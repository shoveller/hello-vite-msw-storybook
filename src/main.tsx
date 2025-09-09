import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {QueryClient, QueryClientContext} from "@tanstack/react-query";
import {setupWorker} from "msw/browser";
import {error, loading, success} from "./mock/pokelist/api.ts";

const enableMSW = async () => {
    const worker = setupWorker(error)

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

