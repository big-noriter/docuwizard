import { QueryClientProvider } from '@tanstack/react-query';
import { Route, Switch } from 'wouter';
import { queryClient } from '@/lib/queryClient';
import Home from '@/pages/Home';
import { Toaster } from '@/hooks/use-toast';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="h-screen bg-background">
        <Switch>
          <Route path="/" component={Home} />
          <Route>
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h1 className="text-2xl font-bold mb-4">페이지를 찾을 수 없습니다</h1>
                <p className="text-muted-foreground">요청하신 페이지가 존재하지 않습니다.</p>
              </div>
            </div>
          </Route>
        </Switch>
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}

export default App;