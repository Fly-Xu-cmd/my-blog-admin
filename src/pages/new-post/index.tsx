import { LoadingOutlined, PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-components';
import {
  App,
  Button,
  Card,
  Col,
  Flex,
  Input,
  Row,
  Select,
  Space,
  Switch,
  Tag,
  Typography,
  Upload,
} from 'antd';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MarkdownEditor, SummaryInput, TitleInput } from '@/components';
import { PreviewImage } from '@/components/PreviewImage';
import { useWritingDraft } from '@/components/WritingDraft';
import WritingGuard from '@/components/WritingGuard';
import { addPost, getCategories, getTags } from '@/services/nextjs/index';
import { creationKey, uploadImage } from '@/utils/api';

const baseUrl = process.env.BASE_API_URL || 'http://localhost:3000/';

// 七牛云返回的是完整 URL；只有相对路径才需要拼接 baseUrl
const resolveImageUrl = (url?: string) =>
  url && !/^https?:\/\//.test(url) ? baseUrl + url : url;

const NewPost: React.FC = () => {
  const { message } = App.useApp();
  const titleId = useId();
  const excerptId = useId();
  const coverId = useId();
  const categoryId = useId();
  const tagsId = useId();
  const contentId = useId();

  const requestKey = useRef<{ key?: string; hash?: string }>({});
  const submittingRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState<string>();
  const [excerpt, setExcerpt] = useState<string>();
  const [content, setContent] = useState<string>(
    '## 在此处输入内容\n\n- 支持列表\n- 支持引用\n- 支持代码块',
  );
  const [imageUrl, setImageUrl] = useState<string | undefined>('');
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<any[]>([]);
  const [categoryValue, setCategoryValue] = useState<number | undefined>();
  const [categoryOptions, setCategoryOptions] = useState<
    { label: string; value: number }[]
  >([]);
  const [tags, setTags] = useState<string[] | undefined>([]);
  const [tagOptions, setTagOptions] = useState<
    { label: string; value: string }[]
  >([]);
  const [autoGenerateTitle, setAutoGenerateTitle] = useState(false);
  const [autoGenerateSummary, setAutoGenerateSummary] = useState(false);
  const [editorUploading, setEditorUploading] = useState(false);
  const fields = {
    title,
    excerpt,
    content,
    cover: imageUrl,
    slug,
    categoryId: categoryValue,
    tags,
    autoGenerateTitle,
    autoGenerateSummary,
  };
  const baseline = useRef(JSON.stringify(fields));
  const dirty = JSON.stringify(fields) !== baseline.current;
  const draft = useWritingDraft(
    'new-post',
    fields,
    dirty,
    requestKey,
    (value) => {
      setTitle(value.title);
      setExcerpt(value.excerpt);
      setContent(value.content || '');
      setImageUrl(value.cover || '');
      setSlug(value.slug || '');
      setCategoryValue(value.categoryId);
      setTags(value.tags || []);
      setAutoGenerateTitle(!!value.autoGenerateTitle);
      setAutoGenerateSummary(!!value.autoGenerateSummary);
    },
    submitting || loading || editorUploading,
  );

  const selectedTags = useMemo(() => tags || [], [tags]);

  useEffect(() => {
    getCategories()
      .then((r) => {
        if (r.ok) {
          const { data } = r;
          return data;
        }
        throw new Error(`Request failed: ${r.error}`);
      })
      .then((categories) =>
        setCategoryOptions(
          categories?.map((cat) => ({
            label: cat.name || '',
            value: cat.id || 0,
          })) || [],
        ),
      )
      .catch((err) => console.error('加载分类失败:', err));

    getTags()
      .then((r) => {
        if (r.ok) {
          const { data } = r;
          return data;
        }
        throw new Error(`Request failed: ${r.error}`);
      })
      .then((loadedTags) => {
        setTagOptions(
          loadedTags?.map((tag) => ({
            label: tag.name || '',
            value: tag.name || '',
          })) || [],
        );
      })
      .catch((err) => console.error('加载标签失败:', err));
  }, []);

  const submitPost = async (nextPublished: boolean) => {
    if (submittingRef.current) return;
    if (loading || editorUploading) {
      message.info('图片上传完成后再保存');
      return;
    }
    if ((!title && !autoGenerateTitle) || !content) {
      message.error('缺少标题和内容');
      return;
    }
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const payload = {
        title,
        excerpt,
        content,
        cover: imageUrl,
        categoryId: categoryValue,
        published: nextPublished,
        tags,
        autoGenerateTitle,
        autoGenerateSummary,
        ...(slug ? { slug } : {}),
      };
      const idempotencyKey = creationKey(requestKey.current, payload);
      draft.persist();
      const result = await addPost(payload, idempotencyKey);
      if (!result.ok) throw new Error(result.error || '保存失败');
      requestKey.current = {};
      draft.clear();
      baseline.current = JSON.stringify({
        title: '',
        excerpt: '',
        content: '',
        cover: '',
        slug: '',
        categoryId: undefined,
        tags: [],
        autoGenerateTitle: false,
        autoGenerateSummary: false,
      });
      setTitle('');
      setExcerpt('');
      setSlug('');
      setContent('');
      setImageUrl('');
      setTags([]);
      setCategoryValue(undefined);
      setAutoGenerateTitle(false);
      setAutoGenerateSummary(false);
      message.success(nextPublished ? '发布成功' : '草稿已保存');
    } catch (e: any) {
      message.error(
        e.response?.data?.error || e.message || '请求失败，可重试原请求',
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const uploadButton = (
    <div
      style={{ width: 104, height: 104, display: 'grid', placeItems: 'center' }}
    >
      {loading ? <LoadingOutlined /> : <PlusOutlined />}
      <div style={{ marginTop: 8 }}>上传封面</div>
    </div>
  );

  const beforeUpload = (file: File) => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    setFileList([...fileList, file]);
    if (!isJpgOrPng) {
      message.error('只能上传 JPG/PNG 格式的图片!');
      return Upload.LIST_IGNORE;
    }
    setLoading(true);
    return isJpgOrPng;
  };

  const handleChange = (info: any) => {
    if (info.file.status === 'uploading') {
      return;
    }
    if (info.file.status === 'done') {
      setImageUrl(info.file.response.url);
      setLoading(false);
    }
    if (info.file.status === 'error') {
      message.error(`上传失败!${info.file.error}`);
      setLoading(false);
    }
  };

  return (
    <PageContainer
      title="新增博客"
      subTitle="完善标题、摘要、分类、标签和正文内容后即可发布"
      extra={
        <Space>
          <Button disabled={submitting} onClick={() => submitPost(false)}>
            保存草稿
          </Button>
          <Button
            type="primary"
            loading={submitting}
            onClick={() => submitPost(true)}
          >
            发布博客
          </Button>
        </Space>
      }
    >
      <WritingGuard
        dirty={dirty}
        busy={submitting || loading || editorUploading}
      />
      {draft.notice}
      <fieldset
        disabled={submitting}
        inert={submitting || undefined}
        style={{ border: 0, margin: 0, padding: 0 }}
      >
        <Row gutter={[24, 24]} align="stretch">
          <Col xs={24} lg={16}>
            <Card
              title="文章内容"
              extra={<Tag color="blue">Markdown</Tag>}
              styles={{ body: { paddingTop: 16 } }}
            >
              <Flex vertical gap={24}>
                <Input
                  placeholder="链接 slug（留空自动生成拼音）"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  maxLength={160}
                />
                <Flex vertical gap={8}>
                  <Flex align="center" justify="space-between">
                    <Typography.Text strong>标题</Typography.Text>
                    <Switch
                      size="small"
                      checked={autoGenerateTitle}
                      onChange={setAutoGenerateTitle}
                      checkedChildren="自动生成"
                      unCheckedChildren="手动输入"
                    />
                  </Flex>
                  <TitleInput
                    id={titleId}
                    value={title}
                    disabled={autoGenerateTitle}
                    onTitleChange={(val: string) => setTitle(val)}
                  />
                </Flex>

                <Flex vertical gap={8}>
                  <Flex align="center" justify="space-between">
                    <Typography.Text strong>摘要</Typography.Text>
                    <Switch
                      size="small"
                      checked={autoGenerateSummary}
                      onChange={setAutoGenerateSummary}
                      checkedChildren="自动生成"
                      unCheckedChildren="手动输入"
                    />
                  </Flex>
                  <SummaryInput
                    id={excerptId}
                    value={excerpt}
                    disabled={autoGenerateSummary}
                    onSummaryChange={(val: string) => setExcerpt(val)}
                  />
                </Flex>

                <Flex vertical gap={8}>
                  <Flex align="center" justify="space-between">
                    <Typography.Text strong>内容</Typography.Text>
                    <Typography.Text type="secondary">
                      支持列表、引用、代码块、表格等 Markdown 语法
                    </Typography.Text>
                  </Flex>
                  <MarkdownEditor
                    disabled={submitting}
                    onUploadingChange={setEditorUploading}
                    id={contentId}
                    height={560}
                    value={content}
                    onChange={setContent}
                    baseUrl={baseUrl}
                  />
                </Flex>
              </Flex>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card title="发布设置" styles={{ body: { paddingTop: 16 } }}>
              <Flex vertical gap={20}>
                <div>
                  <Typography.Text strong>封面图片</Typography.Text>
                  <div style={{ marginTop: 12 }}>
                    <Upload
                      disabled={submitting || loading}
                      id={coverId}
                      name="file"
                      listType="picture-card"
                      className="avatar-uploader"
                      showUploadList={false}
                      fileList={fileList}
                      customRequest={async (opts) => {
                        try {
                          const url = await uploadImage(opts.file as File);
                          setImageUrl(url);
                          opts.onSuccess?.({ url });
                        } catch (e: any) {
                          opts.onError?.(e);
                        }
                      }}
                      beforeUpload={beforeUpload}
                      onChange={handleChange}
                    >
                      {imageUrl ? (
                        <PreviewImage
                          key={imageUrl}
                          cover
                          draggable={false}
                          src={resolveImageUrl(imageUrl)}
                          alt="cover"
                          style={{ width: '100%', borderRadius: 12 }}
                        />
                      ) : (
                        uploadButton
                      )}
                    </Upload>
                  </div>
                </div>

                <div>
                  <Typography.Text strong>分类</Typography.Text>
                  <Select
                    id={categoryId}
                    placeholder="请选择分类"
                    allowClear
                    style={{ width: '100%', marginTop: 8 }}
                    options={categoryOptions}
                    value={categoryValue}
                    onChange={(e) => {
                      setCategoryValue(e);
                    }}
                  />
                </div>

                <div>
                  <Typography.Text strong>标签</Typography.Text>
                  <Select
                    id={tagsId}
                    placeholder="请选择标签(多选)"
                    style={{ width: '100%', marginTop: 8 }}
                    mode="tags"
                    allowClear
                    value={tags}
                    options={
                      tagOptions.length
                        ? tagOptions
                        : [
                            { label: 'React', value: 'React' },
                            { label: 'Next.js', value: 'Next.js' },
                          ]
                    }
                    onChange={(e) => {
                      setTags(e as string[]);
                    }}
                  />
                  <div style={{ marginTop: 12 }}>
                    {selectedTags.map((tag) => (
                      <Tag key={tag} color="geekblue">
                        {tag}
                      </Tag>
                    ))}
                  </div>
                </div>
              </Flex>
            </Card>
          </Col>
        </Row>
      </fieldset>
    </PageContainer>
  );
};

export default NewPost;
