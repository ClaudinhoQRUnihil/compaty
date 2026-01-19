import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import Feed from "./pages/Feed";
import Questionnaires from "./pages/Questionnaires";
import QuestionnaireDetail from "./pages/QuestionnaireDetail";
import Exclusivities from "./pages/Exclusivities";
import Friends from "./pages/Friends";
import Crushes from "./pages/Crushes";
import Groups from "./pages/Groups";
import BasicQuestionnaire from "./pages/BasicQuestionnaire";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/profile" component={Profile} />
      <Route path="/feed" component={Feed} />
      <Route path="/questionnaires" component={Questionnaires} />
      <Route path="/questionnaire/:id" component={QuestionnaireDetail} />
      <Route path="/exclusivities" component={Exclusivities} />
      <Route path="/friends" component={Friends} />
      <Route path="/crushes" component={Crushes} />
      <Route path="/groups" component={Groups} />
      <Route path="/questionnaire/basic" component={BasicQuestionnaire} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
