import { FiltersToggleGroup } from "./filters-toggle-group";
import { ListOptionsPanel } from "./list-options-panel";
import { ListViewPanel } from "./list-view-panel";

export const MediaToolbar = () => (
  <div className="relative flex items-center justify-between py-2 md:py-0 md:after:absolute md:after:bottom-0 md:after:-left-[100vw] md:after:w-[200vw] md:after:border-b md:after:border-b-gray-500">
    <ListViewPanel />
    <div className="w-full md:mx-6 md:w-auto md:min-w-0 md:flex-1 md:[scrollbar-width:none] md:overflow-x-auto">
      <FiltersToggleGroup />
    </div>
    <ListOptionsPanel />
  </div>
);
