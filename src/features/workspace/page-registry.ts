import Page0 from "./pages/admin-admins";
import Page1 from "./pages/admin-attendance";
import Page2 from "./pages/admin-company";
import Page3 from "./pages/admin-dashboard";
import Page4 from "./pages/admin-departments-add";
import Page5 from "./pages/admin-departments";
import Page6 from "./pages/admin-departments-id";
import Page7 from "./pages/admin-employees-add";
import Page8 from "./pages/admin-employees";
import Page9 from "./pages/admin-employees-id";
import Page10 from "./pages/admin-menus";
import Page11 from "./pages/admin-profile";
import Page12 from "./pages/admin-roles-create";
import Page13 from "./pages/admin-roles";
import Page14 from "./pages/employee-attendance";
import Page15 from "./pages/employee-dashboard";
import Page16 from "./pages/employee-team";
import Page17 from "./pages/common-profile";
import Page18 from "./pages/common-security";
import Page19 from "./pages/admin-customers";
import Page20 from "./pages/admin-products";
import InventoryPage from "./pages/common-inventory";
import DeliveriesPage from "./pages/common-deliveries";

export const workspacePages = {
  "admin:/admins": Page0,
  "admin:/attendance": Page1,
  "admin:/company": Page2,
  "admin:/customers": Page19,
  "admin:/products": Page20,
  "admin:/inventory": InventoryPage,
  "admin:/deliveries": DeliveriesPage,
  "admin:/dashboard": Page3,
  "admin:/departments/add": Page4,
  "admin:/departments": Page5,
  "admin:/departments/[id]": Page6,
  "admin:/employees/add": Page7,
  "admin:/employees": Page8,
  "admin:/employees/[id]": Page9,
  "admin:/menus": Page10,
  "admin:/profile": Page11,
  "admin:/roles/create": Page12,
  "admin:/roles": Page13,
  "employee:/attendance": Page14,
  "employee:/customers": Page19,
  "employee:/products": Page20,
  "employee:/inventory": InventoryPage,
  "employee:/deliveries": DeliveriesPage,
  "employee:/dashboard": Page15,
  "employee:/employees": Page8,
  "employee:/employees/add": Page7,
  "employee:/employees/[id]": Page9,
  "employee:/team": Page16,
  "common:/profile": Page17,
  "common:/security": Page18,
};
