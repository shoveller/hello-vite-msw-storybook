import type { Preview } from '@storybook/react-vite'
import {QueryClient, QueryClientContext} from "@tanstack/react-query";
import {initialize, mswLoader} from "msw-storybook-addon";

initialize()

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },
  },
    decorators: [(Story) => {
        return <QueryClientContext value={new QueryClient({
            defaultOptions: {
                queries: {
                    retry: 0
                }
            }
        })}><Story /></QueryClientContext>
    }],
    loaders: [mswLoader],
};

export default preview;