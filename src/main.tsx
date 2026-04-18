import React from 'react';
import ReactDOM from 'react-dom/client';
import { ChakraProvider, extendTheme } from '@chakra-ui/react';
import App from './App';

const theme = extendTheme({
  styles: {
    global: {
      'html, body, #root': {
        minHeight: '100%',
        backgroundColor: '#081823',
        color: '#f7f7f7'
      },
      body: {
        margin: 0,
        fontFamily: 'Inter, system-ui, sans-serif'
      }
    }
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ChakraProvider theme={theme}>
      <App />
    </ChakraProvider>
  </React.StrictMode>
);
