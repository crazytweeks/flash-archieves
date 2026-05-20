import Link from "next/link";
import LoginForm from "./LoginForm";

type PageProps = { params: Promise<{ slug: string }> };

const LoginPage = async ({ params }: PageProps) => {
	const { slug } = await params;
	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted px-4 py-10">
			<div className="w-full max-w-md">
				<div className="rounded-2xl border bg-card shadow-sm">
					<div className="p-6 sm:p-8">
						<div className="mb-6 text-center">
							<h1 className="text-2xl font-semibold tracking-tight">
								Welcome back
							</h1>
							<p className="text-sm text-muted-foreground mt-1">
								Sign in to continue
							</p>
						</div>
						<LoginForm slug={slug} />
						<div className="mt-4 flex justify-between text-sm">
							<Link
								className="text-muted-foreground hover:underline"
								href={`/recover-password`}
							>
								Forgot password?
							</Link>
							<p className="text-muted-foreground">
								Don&apos;t have an account?{" "}
								<Link
									className="font-medium text-primary hover:underline"
									href={`/register`}
								>
									Sign up
								</Link>
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default LoginPage;
