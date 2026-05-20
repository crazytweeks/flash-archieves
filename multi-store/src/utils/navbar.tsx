import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { User } from "@/payload-types";
import { getServerSideURL } from "@/utils/getURL";

// Overload for when nullUserRedirect is provided (user and token are guaranteed)
export async function getMeUser(args: {
	nullUserRedirect: string;
	validUserRedirect?: string;
}): Promise<{
	user: User;
	token: string;
}>;

// Overload for when nullUserRedirect is not provided (user and token can be null/undefined)
export async function getMeUser(args?: {
	nullUserRedirect?: undefined;
	validUserRedirect?: string;
}): Promise<{
	user: User | null;
	token: string | undefined;
}>;

// Implementation
export async function getMeUser(args?: {
	nullUserRedirect?: string;
	validUserRedirect?: string;
}): Promise<{
	user: User | null;
	token: string | undefined;
}> {
	try {
		const { nullUserRedirect, validUserRedirect } = args || {};
		const cookieStore = await cookies();
		const token = cookieStore.get("payload-token")?.value;

		// If there's no token and we are supposed to redirect, do it early.
		// This also implies user will be null.
		if (nullUserRedirect && !token) {
			redirect(nullUserRedirect);
			// Note: redirect() throws an error, so this path won't actually return below,
			// but for type safety, if it somehow continued, user would be null.
			// However, the overload signature for nullUserRedirect guarantees a User.
			// This is a slight mismatch if redirect doesn't throw, but redirect() is expected to.
		}

		if (!token) {
			// If no token and no nullUserRedirect, return null user and undefined token
			return { user: null, token: undefined };
		}

		const meUserReq = await fetch(`${getServerSideURL()}/api/users/me`, {
			headers: {
				Authorization: `JWT ${token}`, // Token is guaranteed to be a string here if we reach this point
			},
		});

		// Try to parse JSON, but handle cases where it might not be valid (e.g., server error HTML page)
		let userResponsePayload: Awaited<ReturnType<typeof meUserReq.json>>;
		try {
			userResponsePayload = await meUserReq.json();
		} catch (_e: unknown) {
			// If JSON parsing fails and we need to redirect, do it.
			if (nullUserRedirect) {
				redirect(nullUserRedirect);
			}
			// Otherwise, return null user.
			return { user: null, token }; // Token is available here
		}

		const user = userResponsePayload?.user as User | null | undefined;

		if (validUserRedirect && meUserReq.ok && user) {
			redirect(validUserRedirect);
		}

		// If the request was not OK or user is not present, and we need to redirect
		if (nullUserRedirect && (!meUserReq.ok || !user)) {
			redirect(nullUserRedirect);
			// As above, redirect() is expected to throw.
		}

		// If request not ok or no user, and no redirect, return null user
		if (!meUserReq.ok || !user) {
			return { user: null, token }; // Token is available
		}

		// If we reach here, user is valid and token is valid
		return {
			user, // User is guaranteed by the logic above if nullUserRedirect was set
			token, // Token is guaranteed
		};
	} catch (error: unknown) {
		// If the error is a NEXT_REDIRECT error, rethrow it to let Next.js handle the redirect.
		// This is important because redirect() throws a specific error.
		if (
			typeof error === "object" &&
			error !== null &&
			"message" in error &&
			typeof error.message === "string" &&
			error.message.startsWith("NEXT_REDIRECT")
		) {
			throw error;
		}

		// If we are in a situation where nullUserRedirect was provided,
		// a redirect should have happened. If we still reach here, it's an unexpected state.
		// However, to satisfy the overload, we'd theoretically not hit this for the "guaranteed user" case
		// if redirect() works as expected.
		// For the general case, or if redirect fails silently (which it shouldn't), return nulls.
		if (args?.nullUserRedirect) {
			// This path should ideally not be hit if redirect() works as expected.
			// If it is, it means the redirect failed and we can't guarantee a user.
			// To be safe and fulfill the contract if redirect *could* fail,
			// we might have to reconsider the "guaranteed" nature or ensure redirect always throws.
			// For now, assuming redirect() throws, this specific branch of the catch is less critical
			// for the nullUserRedirect case.
			// However, if redirect is caught by this generic catch, we must ensure it's re-thrown if it's a redirect error.
			// If it's another error and nullUserRedirect is set, we *should* have redirected.
			// This implies an issue if we get here with nullUserRedirect set and it's not a redirect error.
			// Fallback to redirecting again if nullUserRedirect is set and error is not NEXT_REDIRECT
			redirect(args.nullUserRedirect);
		}

		return {
			user: null,
			token: undefined,
		};
	}
}
