import { usePage } from '@inertiajs/react';

export type ClientPermissions = {
    canManageTeam: boolean;
    canCreateContent: boolean;
    canApproveContent: boolean;
    canManageBilling: boolean;
    canManageBrand: boolean;
    canManageClientProfile: boolean;
};

export type ClientRole = 'owner' | 'admin' | 'editor' | 'viewer' | 'none';

interface AuthUser {
    id: number;
    name: string;
    email: string;
    is_admin?: boolean;
}

interface AuthShape {
    user?: AuthUser;
    role?: ClientRole;
    isAdmin?: boolean;
    permissions?: Partial<ClientPermissions>;
}

const DEFAULTS: ClientPermissions = {
    canManageTeam: false,
    canCreateContent: false,
    canApproveContent: false,
    canManageBilling: false,
    canManageBrand: false,
    canManageClientProfile: false,
};

export function usePermissions() {
    const page = usePage();
    const auth = ((page.props as { auth?: AuthShape }).auth ?? {}) as AuthShape;

    return {
        user: auth.user ?? null,
        role: (auth.role ?? 'none') as ClientRole,
        isAdmin: Boolean(auth.isAdmin ?? auth.user?.is_admin),
        permissions: { ...DEFAULTS, ...(auth.permissions ?? {}) } as ClientPermissions,
    };
}