import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Shell } from "@/ui/Shell";
import Home from "@/pages/Home";

const Collections = lazy(() => import("@/pages/Collections")), Vehicle = lazy(() => import("@/pages/Vehicle")), Tours = lazy(() => import("@/pages/Tours")), Tour = lazy(() => import("@/pages/Tour")), Gallery = lazy(() => import("@/pages/Gallery")), Timeline = lazy(() => import("@/pages/Timeline")), Engines = lazy(() => import("@/pages/Engines")), Compare = lazy(() => import("@/pages/Compare")), Garage = lazy(() => import("@/pages/Garage")), Museum = lazy(() => import("@/pages/Museum")), Credits = lazy(() => import("@/pages/Credits")), Lost = lazy(() => import("@/pages/Lost"));
const R = (C: React.ComponentType) => <Suspense fallback={<div className="wait" role="status" aria-label="Chargement" />}><C /></Suspense>;
export default function App() {
  return (
    <Routes><Route element={<Shell />}>
      <Route index element={<Home />} /><Route path="collections" element={R(Collections)} /><Route path="vehicules/:slug" element={R(Vehicle)} /><Route path="expositions" element={R(Tours)} /><Route path="expositions/:id" element={R(Tour)} /><Route path="galerie" element={R(Gallery)} /><Route path="histoire" element={R(Timeline)} /><Route path="moteurs" element={R(Engines)} /><Route path="comparer" element={R(Compare)} /><Route path="garage" element={R(Garage)} /><Route path="contact" element={R(Museum)} /><Route path="credits" element={R(Credits)} /><Route path="*" element={R(Lost)} />
    </Route></Routes>
  );
}
