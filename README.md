# 프로그램 스케폴드
- 타입스크립트제 react 프로젝트를 스케폴드
```sh
pnpm create vite@latest
```

# react-query 통합
```
pnpm i @tanstack/react-query
```

- `App.tsx` 에 가장 일반적인 상태 3개를 구현
```tsx
import './App.css'
import {useQuery} from "@tanstack/react-query";

function App() {
  const { data, isError, isLoading } =useQuery({
      queryKey: ['pokelist'],
      queryFn: () => fetch('https://pokeapi.co/api/v2/pokemon?limit=10&offset=0').then(res => res.json())
  })

  if (isLoading){
      return <>로딩</>
  }

  if (isError) {
      return <>에러</>
  }

  return (
    <>
        {JSON.stringify(data)}
    </>
  )
}

export default App
```

- 정상적인 렌더링을 확인한 다음에, 네트워크를 캡쳐해서 mock 파일로 만든다.
- `src/mock/pokelist/success.json`
```json
{
  "count": 1302,
  "next": "https://pokeapi.co/api/v2/pokemon?offset=10&limit=10",
  "previous": null,
  "results": [
    {
      "name": "bulbasaur",
      "url": "https://pokeapi.co/api/v2/pokemon/1/"
    }
  ]
}
```

# msw 통합
- 설치
```sh
pnpm i msw -D
```

- 서비스워커 생성
```sh
 pnpm msw init ./public --save
```

- `src/mock/pokelist/api.ts` 에 mock api 생성
    - 프로그램의 상태를 일반화하면 성공/실패/로딩 3개로 수렴한다는 생각에서 착안한 패턴이다.
```ts
import {delay, http, HttpResponse} from "msw";
import sucessMock from './success.json'

export const success = http.get('https://pokeapi.co/api/v2/pokemon', () => {
    return HttpResponse.json(sucessMock)
})

export const loading = http.get('https://pokeapi.co/api/v2/pokemon', async () => {
    await delay(999999)
})

export const error = http.get('https://pokeapi.co/api/v2/pokemon', async () => {
    return HttpResponse.error()
})
```

- `src/main.tsx` 에 클라이언트 사이드 인스톨
    - 3개의 핸들러가 잘 동작하는 것을 확인한다.
```tsx
import App from './App.tsx'
import {QueryClient, QueryClientContext} from "@tanstack/react-query";
import {setupWorker} from "msw/browser";
import {error, loading, success} from "./mock/pokelist/api.ts";

const enableMSW = async () => {
    const worker = setupWorker(success)

    return worker.start()
}

enableMSW().then(() => {
    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <QueryClientContext value={new QueryClient()}>
                <App />
            </QueryClientContext>
        </StrictMode>,
    )
})
```

# 스토리북 설치
- 인스톨
```sh
pnpm create storybook@latest
```

- `.storybook/preview.ts` 를 `.storybook/preview.tsx` 로 개명한다.
    - 데코레이터로 react-query 프로바이더를 추가할 것이기 때문이다.
```tsx
import type { Preview } from '@storybook/react-vite'
import {QueryClient, QueryClientContext} from "@tanstack/react-query";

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
		return (
		. <QueryClientContext value={
				new QueryClient({
					defaultOptions: {
						queries: {
							retry: 0
						}
				}
			})}>
				<Story />
			</QueryClientContext>
		)
	}],
};

export default preview;
```

- 타입에러가 발생한다.
    - vite 개발환경은 빌드타임과 런타임을 논리적으로 별도의 프로젝트로 간주하기 때문이다.
- `tsconfig.node.json` 을 수정한다.
```json
{
  "compilerOptions": {
    /* JSX */
    "jsx": "react-jsx",
  },
  "include": [".storybook/preview.tsx", ".storybook/main.ts"]
}
```

- `src/App.stories.tsx` 라는 스토리를 추가한다.
    - 렌더링 성공을 확인하자
```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import App from './App';

const meta = {
	component: App,
} satisfies Meta<typeof App>;

export default meta;

export type Story = StoryObj<typeof meta>;

export const 성공 = {};
```

# 스토리북 + react-query + msw (정석)
- 애드온 설치
```sh
pnpm i msw-storybook-addon -D
```

- `.storybook/preview.tsx` 에 애드온 통합
```diff
import type { Preview } from '@storybook/react-vite'
import {QueryClient, QueryClientContext} from "@tanstack/react-query";
+import {initialize, mswLoader} from "msw-storybook-addon";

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
		return (
		. <QueryClientContext value={
				new QueryClient({
					defaultOptions: {
						queries: {
							retry: 0
						}
				}
			})}>
				<Story />
			</QueryClientContext>
		)
	}],
+ loaders: [mswLoader],
};

export default preview;
```

- `src/App.stories.tsx` 확장
    - 이로서 e2e 테스트 구현이 된다
```tsx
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
```