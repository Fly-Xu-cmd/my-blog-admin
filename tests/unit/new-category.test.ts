import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from 'antd';
import { createElement, type ReactNode } from 'react';

const addCategory = jest.fn().mockResolvedValue({ ok: true, data: { id: 1 } });
const addTag = jest.fn().mockResolvedValue({ ok: true, data: { id: 2 } });
jest.doMock('../../src/services/nextjs', () => ({
  getCategories: async () => ({ data: [] }),
  getTags: async () => ({ data: [] }),
  addCategory,
  addTag,
}));
jest.doMock('@ant-design/pro-components', () => ({
  PageContainer: ({ children }: { children: ReactNode }) => children,
}));
const NewCategory = require('../../src/pages/new-category').default;

test('category and tag drafts stay independent when typing and submitting', async () => {
  window.matchMedia = jest.fn().mockReturnValue({
    matches: false,
    addListener: jest.fn(),
    removeListener: jest.fn(),
  });
  render(createElement(App, null, createElement(NewCategory)));
  const category =
    screen.getByPlaceholderText<HTMLInputElement>(/输入分类名称/);
  const tag = screen.getByPlaceholderText<HTMLInputElement>(/输入标签名称/);

  fireEvent.change(category, { target: { value: '前端' } });
  expect(tag.value).toBe('');
  fireEvent.change(tag, { target: { value: 'React' } });
  expect(category.value).toBe('前端');

  fireEvent.keyDown(category, { key: 'Enter', keyCode: 13 });
  await waitFor(() => expect(category.value).toBe(''));
  expect(addCategory).toHaveBeenCalledWith({ name: '前端' });
  expect(tag.value).toBe('React');

  fireEvent.change(category, { target: { value: '后端' } });
  fireEvent.click(screen.getAllByRole('button', { name: /添加/ })[1]);
  await waitFor(() => expect(tag.value).toBe(''));
  expect(addTag).toHaveBeenCalledWith({ name: 'React' });
  expect(category.value).toBe('后端');
});
