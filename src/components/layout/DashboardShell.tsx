import type { CSSProperties, PropsWithChildren } from 'react'
import { Link } from '@tanstack/react-router'
import { LogIn, Menu } from 'lucide-react'
import brandLogo from '../../assets/Brand-Logo.svg'
import { DASHBOARD_COPY } from '../../constants/dashboard'
import { Icons } from '../../constants/icons'
import { useAuth } from '../../context/AuthContext'
import { navigationIcons, PUBLIC_DASHBOARD_NAVIGATION } from '../../lib/dashboard-access'
import type { DashboardView } from '../../types/dashboard'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'

type DashboardShellProps = PropsWithChildren<{
  activeView: DashboardView
}>

function DashboardShell({ activeView, children }: DashboardShellProps) {
  const { session, logout } = useAuth()
  const user = session?.userDetails
  const fullName = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase()
  const navigation = PUBLIC_DASHBOARD_NAVIGATION
  const handleLogout = () => {
    logout()
    window.location.assign('/login')
  }

  return (
    <TooltipProvider>
      <SidebarProvider style={{ '--sidebar-width': '9.5rem' } as CSSProperties}>
        <Sidebar className="border-r border-[#f2f2f2] bg-white" collapsible="offcanvas">
          <SidebarHeader className="px-4 pb-8 pt-4">
            <Link to="/dashboard" aria-label="QueensMonie dashboard">
              <img className="h-auto w-24" src={brandLogo} alt="QueensMonie" />
            </Link>
          </SidebarHeader>

          <SidebarContent className="px-2">
            <SidebarMenu className="gap-2">
              {navigation.map((item) => {
                const Icon = navigationIcons[item.id]
                const isActive = item.id === activeView

                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      render={<Link to={item.href} />}
                      isActive={isActive}
                      size="lg"
                      tooltip={item.label}
                      className={isActive ? 'h-9 rounded-lg bg-qm-brand text-[10px] text-white hover:bg-qm-brand hover:text-white data-active:!bg-qm-brand data-active:!text-white' : 'h-9 rounded-lg text-[10px] text-qm-ink hover:bg-[#fff4f4]'}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="gap-7 px-4 pb-5">
            {session ? (
              <a className="flex items-center gap-2 text-sm font-medium text-qm-ink" href="#help-center">
                <Icons.group className="h-4.75 w-4.75" />
                {DASHBOARD_COPY.helpCenter}
              </a>
            ) : null}
            {session ? (
              <button className="flex cursor-pointer items-center gap-2 text-sm font-medium text-qm-brand" type="button" onClick={handleLogout}>
                <Icons.logoutBrandIcon className="h-4.75 w-4.75" />
                {DASHBOARD_COPY.logout}
              </button>
            ) : (
              <Link className="flex items-center gap-2 text-xs font-medium text-qm-brand" to="/login">
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </Link>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="min-w-0 flex-1 bg-white">
          <header className="flex h-14 items-center justify-between border-b border-[#f3f3f3] px-5 md:justify-end md:px-10">
            <SidebarTrigger className="md:hidden" aria-label="Open dashboard navigation">
              <Menu />
            </SidebarTrigger>
            <div className="flex items-center gap-5 text-xs">
              <button className="rounded-full text-qm-brand focus:outline-none focus-visible:ring-4 focus-visible:ring-qm-brand/20" type="button" aria-label="Notifications">
                <Icons.notification className="h-[18px] w-[18px]" />
              </button>
              {session ? (
                <button className="flex items-center gap-2 font-medium text-qm-brand" type="button" onClick={handleLogout}>
                  <Avatar className="h-8 w-8 border border-qm-border"><AvatarFallback className="bg-[#edf3f8] text-[10px] font-bold text-qm-brand">{initials}</AvatarFallback></Avatar>
                  <span className="hidden text-left sm:block"><span className="block text-[10px] font-semibold text-qm-ink">{fullName}</span></span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8 border border-qm-border">
                    <AvatarFallback className="bg-[#fff6f6] text-[10px] font-bold text-qm-brand">G</AvatarFallback>
                  </Avatar>
                  <span className="hidden text-[10px] font-semibold text-qm-ink sm:block">Guest</span>
                  <Link className="font-semibold text-qm-brand hover:underline" to="/login">Sign in</Link>
                </div>
              )}
            </div>
          </header>
          <div className="mx-auto w-full px-5 py-6 md:px-10 md:py-7">{children}</div>
        </main>
      </SidebarProvider>
    </TooltipProvider>
  )
}

export default DashboardShell
