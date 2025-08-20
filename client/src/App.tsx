import { Route, Router } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import HomePage from '@/pages/HomePage';
import ComponentPage from '@/pages/ComponentPage';
import BuildPage from '@/pages/BuildPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 минут
      retry: 2,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Route path="/" component={HomePage} />
        <Route path="/components/:type" component={ComponentPage} />
        <Route path="/build" component={BuildPage} />
        <Route path="*">
          <HomePage />
        </Route>
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}