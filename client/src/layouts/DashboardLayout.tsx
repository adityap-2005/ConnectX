import { Outlet } from "react-router-dom";
import NavigationSidebar from "../components/chat/NavigationSidebar";

export default function DashboardLayout() {
    return (
        <div className="dashboard relative flex h-dvh min-h-0 min-w-0 flex-col overflow-hidden bg-surface md:flex-row">
            <NavigationSidebar className="dashboard-nav order-last md:order-first" />
            <main className="min-h-0 min-w-0 flex-1 overflow-hidden">
                <Outlet />
            </main>
        </div>
    );
}
