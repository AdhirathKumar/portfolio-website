import { BrowserRouter } from "react-router-dom";
import Site from "./Site";
import UnderConstructionPage from "./pages/UnderConstructionPage";

// While true, every route shows the under-construction page instead of the site.
// Set back to false to restore the full site.
const SITE_UNDER_CONSTRUCTION = false;

export default function App() {
  if (SITE_UNDER_CONSTRUCTION) return <UnderConstructionPage />;
  return (
    <BrowserRouter>
      <Site />
    </BrowserRouter>
  );
}
