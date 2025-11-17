import { Route, Switch } from "wouter";
import { Header } from "./components/Header";
import { HomePage } from "./components/HomePage";
import { BuilderPage } from "./components/BuilderPage";
import { AIBuilderPage } from "./components/AIBuilderPage";
import { ComponentListPage } from "./components/ComponentListPage";
import { SharePage } from "./components/SharePage";

function App() {
  return (
    <div className="bg-background min-h-screen">
      <Header />
      <main className="py-8">
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/builder" component={BuilderPage} />
          <Route path="/ai-picker" component={AIBuilderPage} />
          <Route path="/components/:type" component={ComponentListPage} />
          <Route path="/build/:id" component={SharePage} />
          <Route>
            <div className="text-center p-10 text-white text-2xl">404: Страница не найдена</div>
          </Route>
        </Switch>
      </main>
    </div>
  )
}

export default App;