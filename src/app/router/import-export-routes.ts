import type { RouteRecordRaw } from "vue-router";

import ImportExportView from "@/modules/import-export/views/ImportExportView.vue";
import type { APIClient } from "@/shared/api/client";

/** Import and export; shown only when the optional import_export module is enabled. */
export function createImportExportRoutes(client: APIClient | undefined): RouteRecordRaw[] {
  return [
    {
      path: "import-export",
      name: "import-export",
      component: ImportExportView,
      props: () => ({ client }),
      meta: {
        requiresAuthentication: true,
        requiredModule: "import_export",
        requiredPermission: "import_export.bundles.export.system",
      },
    },
  ];
}
