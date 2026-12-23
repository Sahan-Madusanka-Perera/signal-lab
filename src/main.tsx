import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import "./index.css";
import { ThemeProvider } from "./lib/theme";
import { ProgressProvider } from "./lib/progress";
import { DepthProvider } from "./lib/depth";
import { Shell } from "./components/Shell";
import { Home } from "./pages/Home";
import { LessonRoute } from "./pages/LessonRoute";
import { Watch, WatchOne } from "./pages/Watch";
import { Glossary } from "./pages/Glossary";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <DepthProvider>
      <ProgressProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Shell />}>
              <Route path="/" element={<Home />} />
              <Route path="/lesson/:id" element={<LessonRoute />} />
              <Route path="/watch" element={<Watch />} />
              <Route path="/watch/:id" element={<WatchOne />} />
              <Route path="/glossary" element={<Glossary />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ProgressProvider>
      </DepthProvider>
    </ThemeProvider>
    <Analytics />
  </StrictMode>,
);
