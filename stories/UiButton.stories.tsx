import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { Button } from '@/lib/shared/ui/button';

const meta = {
  title: 'UI/Button',
  component: Button,
  args: {
    children: 'Кнопка',
    variant: 'primary',
    size: 'md',
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Danger: Story = { args: { variant: 'danger' } };
export const Large: Story = { args: { size: 'lg', children: 'Продолжить' } };
