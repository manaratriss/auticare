// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import { createTheme, MantineProvider, DirectionProvider } from '@mantine/core';
// import { Notifications } from '@mantine/notifications';
// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import App from './App';

// // Import styles of packages that you've installed.
// import '@mantine/core/styles.css';
// import '@mantine/notifications/styles.css';

// const queryClient = new QueryClient();

// const theme = createTheme({
//   fontFamily: 'Tajawal, sans-serif',
//   headings: { fontFamily: 'Cairo, sans-serif' },
//   primaryColor: 'teal',
//   colors: {
//     // Custom premium teal palette if needed
//     teal: ['#e6fffa', '#b2f5ea', '#81e6d9', '#4fd1c5', '#38b2ac', '#319795', '#2c7a7b', '#285e61', '#234e52', '#1d4044'],
//   },
//   defaultRadius: 'md',
//   cursorType: 'pointer',
// });

// ReactDOM.createRoot(document.getElementById('root')!).render(
//   <React.StrictMode>
//     <QueryClientProvider client={queryClient}>
//       <DirectionProvider initialDirection="rtl">
//         <MantineProvider theme={theme}>
//           <Notifications position="top-left" />
//           <App />
//         </MantineProvider>
//       </DirectionProvider>
//     </QueryClientProvider>
//   </React.StrictMode>
// );
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createTheme, MantineProvider, DirectionProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Auth0Provider } from '@auth0/auth0-react';
import App from './App';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';

const queryClient = new QueryClient();

const theme = createTheme({
  fontFamily: 'Tajawal, sans-serif',
  headings: { fontFamily: 'Cairo, sans-serif' },
  primaryColor: 'teal',
  colors: {
    teal: ['#e6fffa', '#b2f5ea', '#81e6d9', '#4fd1c5', '#38b2ac', '#319795', '#2c7a7b', '#285e61', '#234e52', '#1d4044'],
  },
  defaultRadius: 'md',
  cursorType: 'pointer',
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Auth0Provider
      domain="dev-zf67jc7iuaead6qd.us.auth0.com"
      clientId="23e7IWXoLbfLTDTWZ4qyDfJLxG1E6wBm"
      authorizationParams={{ redirect_uri: window.location.origin }}
    >
      <QueryClientProvider client={queryClient}>
        <DirectionProvider initialDirection="rtl">
          <MantineProvider theme={theme}>
            <Notifications position="top-left" />
            <App />
          </MantineProvider>
        </DirectionProvider>
      </QueryClientProvider>
    </Auth0Provider>
  </React.StrictMode>
);