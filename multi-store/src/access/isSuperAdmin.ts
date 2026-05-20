import type { Access, TypedUser } from "payload";
import type { User } from "@/payload-types";

export const isSuperAdminAccess: Access = ({ req }): boolean => {
	return isSuperAdmin(req.user);
};

export const isSuperAdmin = (user: null | TypedUser | User): boolean => {
	if (
		// user?.roles?.includes("super-admin") ??
		user?.role?.includes("super-admin")
	)
		return true;

	return false;
};
