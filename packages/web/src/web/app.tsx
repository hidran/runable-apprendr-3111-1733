import { Route, Switch, useLocation } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { Navbar } from "./components/navbar";
import { Suspense, lazy } from "react";

// Pages
import Index from "./pages/index";
import SignIn from "./pages/sign-in";
import SignUp from "./pages/sign-up";
import Courses from "./pages/courses";
import CourseDetail from "./pages/course-detail";
import Dashboard from "./pages/dashboard";
import CreatorDashboard from "./pages/creator-dashboard";

// Lazy-loaded pages
const CoursePlayer = lazy(() => import("./pages/course-player"));
const Checkout = lazy(() => import("./pages/checkout"));
const Coaching = lazy(() => import("./pages/coaching"));
const Community = lazy(() => import("./pages/community"));
const Blog = lazy(() => import("./pages/blog"));
const BlogPost = lazy(() => import("./pages/blog-post"));
const Profile = lazy(() => import("./pages/profile"));
const Admin = lazy(() => import("./pages/admin"));
const CourseBuilder = lazy(() => import("./pages/course-builder"));

function PageLoader() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", color: "var(--text-muted)" }}>
      <div style={{ width: 32, height: 32, border: "2px solid var(--border)", borderTopColor: "var(--accent-violet)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );
}

// Routes that hide the navbar (full-screen experiences)
const NO_NAVBAR_ROUTES = ["/courses/", "/creator/courses/"];

function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const hideNav =
    (location.includes("/learn") || location.includes("/build")) &&
    NO_NAVBAR_ROUTES.some(r => location.includes(r));

  return (
    <>
      {!hideNav && <Navbar />}
      {children}
    </>
  );
}

function App() {
  return (
    <Provider>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      <Suspense fallback={<PageLoader />}>
        <Switch>
          {/* Full-screen routes (no navbar) */}
          <Route path="/courses/:id/learn" component={CoursePlayer} />
          <Route path="/creator/courses/:id/build" component={CourseBuilder} />

          {/* Standard routes with navbar */}
          <Route>
            <Layout>
              <Switch>
                <Route path="/" component={Index} />
                <Route path="/sign-in" component={SignIn} />
                <Route path="/sign-up" component={SignUp} />
                <Route path="/courses" component={Courses} />
                <Route path="/courses/:id">
                  {(params) => <CourseDetail />}
                </Route>
                <Route path="/dashboard" component={Dashboard} />
                <Route path="/creator" component={CreatorDashboard} />
                <Route path="/checkout/:id" component={Checkout} />
                <Route path="/coaching" component={Coaching} />
                <Route path="/community" component={Community} />
                <Route path="/blog" component={Blog} />
                <Route path="/blog/:slug" component={BlogPost} />
                <Route path="/profile" component={Profile} />
                <Route path="/admin" component={Admin} />
                <Route>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: "1rem" }}>
                    <h1 style={{ fontSize: "4rem", fontWeight: 800, color: "var(--accent-violet)" }}>404</h1>
                    <p style={{ color: "var(--text-muted)" }}>Page not found</p>
                    <a href="/" style={{ color: "var(--accent-violet)", fontWeight: 600 }}>Go Home</a>
                  </div>
                </Route>
              </Switch>
            </Layout>
          </Route>
        </Switch>
      </Suspense>

      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
