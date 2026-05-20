import Link from "next/link";
import type { FC } from "react";
import RecoverPasswordForm from "./RecoverPasswordForm";

type PageProps = { params: Promise<{ slug: string }> };

const RecoverPasswordPage: FC<PageProps> = async () => {
	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted px-4 py-10">
			<div className="w-full max-w-md">
				<div className="rounded-2xl border bg-card shadow-sm">
					<div className="p-6 sm:p-8">
						<div className="mb-6 text-center">
							<h1 className="text-2xl font-semibold tracking-tight">
								Recover password
							</h1>
							<p className="text-sm text-muted-foreground mt-1">
								We will email you a reset link
							</p>
						</div>
						<RecoverPasswordForm />
						<p className="mt-6 text-center text-sm text-muted-foreground">
							Remembered your password?{" "}
							<Link
								className="font-medium text-primary hover:underline"
								href={`/login`}
							>
								Back to sign in
							</Link>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
};

export default RecoverPasswordPage;
