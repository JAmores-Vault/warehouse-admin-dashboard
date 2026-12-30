import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { MeetingsProvider } from './meetings/MeetingsProvider'
import { routes } from './routes'
import { ShipmentsProvider } from './shipments/ShipmentsProvider'
import { ThemeModeProvider } from './theme/ThemeModeProvider'

const root = document.getElementById('root')
if (!root) throw new Error('index.html is missing the #root element')

const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })

createRoot(root).render(
  <StrictMode>
    <ThemeModeProvider>
      <ShipmentsProvider>
        <MeetingsProvider>
          <RouterProvider router={router} />
        </MeetingsProvider>
      </ShipmentsProvider>
    </ThemeModeProvider>
  </StrictMode>,
)
