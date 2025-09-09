import type {Meta, StoryObj} from '@storybook/react-vite';
import App from './App';
import {error, loading, success} from "./mock/pokelist/api.ts";

const meta = {
    component: App,
} satisfies Meta<typeof App>;

export default meta;

export type Story = StoryObj<typeof meta>;

export const 성공 = {
    parameters: {
        msw: {
            handlers: [success],
        },
    },
};

export const 로딩 = {
    parameters: {
        msw: {
            handlers: [loading],
        },
    },
};

export const 실패 = {
    parameters: {
        msw: {
            handlers: [error],
        },
    },
};
