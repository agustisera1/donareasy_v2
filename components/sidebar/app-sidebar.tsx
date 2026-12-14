"use client";
import {
  Building,
  ChevronUp,
  CircleQuestionMark,
  HandCoins,
  House,
  ListChecks,
  Loader2,
  User2,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { DropdownMenuContent, DropdownMenuItem } from "../ui/dropdown-menu";
import { DropdownMenu, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { signOut } from "@/actions/auth/sign-out";
import { Fragment, Suspense, use, useState } from "react";
import { ProfileDrawer } from "./profile-drawer";
import { EditDrawer } from "./edit-drawer";
import { useUser } from "@/hooks/use-user";
import { useQueryClient } from "@tanstack/react-query";
import { BrandLink } from "@/components/brand-link";
import type { ServiceResult } from "@/lib/shared/result";
import type { RoleName } from "@/lib/types";

const items = [
  {
    title: "Inicio",
    url: `/dashboard/metrics`,
    icon: House,
    role: "institution",
  },
  {
    title: "Inicio",
    url: `/dashboard`,
    icon: House,
    role: "donor",
  },
  {
    title: "Campañas",
    url: `/dashboard/campaigns`,
    icon: ListChecks,
  },
  {
    title: "Donaciones",
    url: `/dashboard/donations`,
    icon: HandCoins,
  },
  {
    title: "Instituciones",
    url: `/dashboard/institutions`,
    icon: Building,
  },
];

function NavMenu({ role }: { role: Promise<ServiceResult<RoleName>> }) {
  const result = use(role);
  const pathname = usePathname();
  const roleName = result.ok ? result.data : null;

  return (
    <SidebarMenu>
      {items.filter((item) => !item.role || item.role === roleName).map((item) => (
        <SidebarMenuItem key={item.url}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.url}
            className="text-sidebar-foreground/70 data-[active=true]:text-sidebar-foreground data-[active=true]:[&>svg]:text-sidebar-primary"
          >
            <Link href={item.url}>
              <item.icon />
              <span>{item.title}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

function NavMenuSkeleton() {
  return (
    <SidebarMenu>
      {["w-16", "w-24", "w-24", "w-28"].map((width, i) => (
        <SidebarMenuItem key={i} className="flex h-8 items-center gap-2 px-2">
          <Skeleton className="size-4" />
          <Skeleton className={`h-4 ${width}`} />
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

export function AppSidebar({
  mode = "dashboard",
  role,
}: {
  mode?: "dashboard" | "onboarding";
  role?: Promise<ServiceResult<RoleName>>;
}) {
  const queryClient = useQueryClient();
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  // Usar el hook useUser para manejar el estado del usuario
  const {
    user,
    loading: loadingUser,
  } = useUser({
    enabled: mode !== "onboarding",
  });

  const logout = async () => {
    queryClient.clear();
    const result = await signOut();
    if (!result.ok) toast.error(result.error);
  };

  const popAccountDialog = () => setProfileDialogOpen(true);
  const popEditDialog = () => setEditDialogOpen(true);

  return (
    <Sidebar>
      <SidebarHeader className="px-4 pt-4">
        <BrandLink />
      </SidebarHeader>

      <SidebarContent>
        {mode === "onboarding" || !role ? null : (
          <SidebarGroup>
            <SidebarGroupLabel>Navegación</SidebarGroupLabel>
            <Suspense fallback={<NavMenuSkeleton />}>
              <NavMenu role={role} />
            </Suspense>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
        <EditDrawer
          open={editDialogOpen}
          onOpenChange={setEditDialogOpen}
          user={user}
        />

        <ProfileDrawer
          open={profileDialogOpen}
          onOpenChange={setProfileDialogOpen}
          user={user}
        />

        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="text-sidebar-foreground/70"
            >
              <a
                href="/manual-de-usuario.pdf"
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir el manual de usuario"
              >
                <CircleQuestionMark />
                <span>Ayuda</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton disabled={!!loadingUser}>
                  {loadingUser ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Fragment>
                      <User2 />
                      <span className="truncate">
                        {user?.role === "donor"
                          ? user?.name + " " + user?.lastname
                          : user?.name}
                      </span>
                      <ChevronUp className="ml-auto" />
                    </Fragment>
                  )}
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="top"
                className="w-(--radix-popper-anchor-width)"
              >
                <DropdownMenuItem
                  disabled={mode === "onboarding"}
                  className="cursor-pointer"
                  onClick={popAccountDialog}
                >
                  <span>Cuenta</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  disabled={mode === "onboarding"}
                  className="cursor-pointer"
                  onClick={popEditDialog}
                >
                  <span>Editar perfil</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer" onClick={logout}>
                  <span>Cerrar Sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
