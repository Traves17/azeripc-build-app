import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Router, Route } from 'wouter';
import { Toaster } from '@/components/ui/toaster';
import HomePage from '@/pages/HomePage';
import ComponentPage from '@/pages/ComponentPage';
import BuildPage from '@/pages/BuildPage';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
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
        <Route component={NotFound} />
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}
