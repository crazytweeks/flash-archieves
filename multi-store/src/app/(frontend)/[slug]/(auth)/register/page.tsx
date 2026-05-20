import Link from "next/link";
import SignupForm from "./SignupForm";

type PageProps = { params: Promise<{ slug: string }> };

const RegisterPage = async ({ params }: PageProps) => {
	const { slug } = await params;
	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted px-4 py-10">
			<div className="w-full max-w-md">
				<div className="rounded-2xl border bg-card shadow-sm">
					<div className="p-6 sm:p-8">
						<div className="mb-6 text-center">
							<h1 className="text-2xl font-semibold tracking-tight">
								Create your account
							</h1>
							<p className="text-sm text-muted-foreground mt-1">
								Join to manage your store
							</p>
						</div>
						<SignupForm slug={slug} />
						<div className="mt-4 flex justify-between text-sm">
							<p className="text-muted-foreground">
								Already have an account?{" "}
								<Link
									className="font-medium text-primary hover:underline"
									href={`/login`}
								>
									Sign in
								</Link>
							</p>
							<Link
								className="text-muted-foreground hover:underline"
								href={`/recover-password`}
							>
								Forgot password?
							</Link>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default RegisterPage;
