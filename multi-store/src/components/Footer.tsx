import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export default function Footer() {
	return (
		<footer className="bg-secondary text-secondary-foreground">
			<div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
				<div className="grid md:grid-cols-4 gap-8">
					{/* Company Info */}
					<div className="col-span-2">
						<h3 className="text-foreground text-lg font-bold mb-4">
							Multi Store
						</h3>
						<p className="text-muted-foreground mb-4 max-w-md">
							Your one-stop destination for quality products. Built with modern
							web technologies to provide the best shopping experience.
						</p>
						<div className="flex space-x-4">
							<Link
								href="/"
								className="text-muted-foreground hover:text-foreground transition-colors"
							>
								<span className="sr-only">Facebook</span>
								<svg
									className="h-6 w-6"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<title>Facebook</title>
									<path
										fillRule="evenodd"
										d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
										clipRule="evenodd"
									/>
								</svg>
							</Link>
							<Link
								href="/"
								className="text-muted-foreground hover:text-foreground transition-colors"
							>
								<span className="sr-only">Twitter</span>
								<svg
									className="h-6 w-6"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<title>Twitter</title>
									<path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
								</svg>
							</Link>
							<Link
								href="/"
								className="text-muted-foreground hover:text-foreground transition-colors"
							>
								<span className="sr-only">Instagram</span>
								<svg
									className="h-6 w-6"
									fill="currentColor"
									viewBox="0 0 24 24"
								>
									<title>Instagram</title>
									<path
										fillRule="evenodd"
										d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 6.62 5.367 11.987 11.988 11.987s11.987-5.367 11.987-11.987C24.014 5.367 18.647.001 12.017.001zM8.449 16.988c-1.297 0-2.448-.49-3.338-1.297C4.198 14.895 3.645 13.61 3.645 12.017s.553-2.878 1.466-3.774c.89-.806 2.041-1.297 3.338-1.297s2.448.49 3.338 1.297c.913.896 1.466 2.182 1.466 3.774s-.553 2.878-1.466 3.774c-.89.806-2.041 1.297-3.338 1.297zm7.598 0c-1.297 0-2.448-.49-3.338-1.297-.913-.896-1.466-2.182-1.466-3.774s.553-2.878 1.466-3.774c.89-.806 2.041-1.297 3.338-1.297s2.448.49 3.338 1.297c.913.896 1.466 2.182 1.466 3.774s-.553 2.878-1.466 3.774c-.89.806-2.041 1.297-3.338 1.297z"
										clipRule="evenodd"
									/>
								</svg>
							</Link>
						</div>
					</div>

					{/* Quick Links */}
					<div>
						<h4 className="text-foreground font-semibold mb-4">Quick Links</h4>
						<ul className="space-y-2">
							<li>
								<Link
									href="/"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Home
								</Link>
							</li>
							<li>
								<Link
									href="/products"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Products
								</Link>
							</li>
							<li>
								<Link
									href="/blog"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Blog
								</Link>
							</li>
							<li>
								<Link
									href="/contact"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Contact
								</Link>
							</li>
						</ul>
					</div>

					{/* Customer Service */}
					<div>
						<h4 className="text-foreground font-semibold mb-4">
							Customer Service
						</h4>
						<ul className="space-y-2">
							<li>
								<Link
									href="/"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Help Center
								</Link>
							</li>
							<li>
								<Link
									href="/"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Returns
								</Link>
							</li>
							<li>
								<Link
									href="/"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Shipping Info
								</Link>
							</li>
							<li>
								<Link
									href="/"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Privacy Policy
								</Link>
							</li>
							<li>
								<Link
									href="/"
									className="text-muted-foreground hover:text-foreground transition-colors"
								>
									Terms of Service
								</Link>
							</li>
						</ul>
					</div>
				</div>

				<Separator className="my-8" />

				<div className="text-center">
					<p className="text-muted-foreground">
						© 2025 Multi Store. Built with{" "}
						<a
							href="https://payloadcms.com"
							className="text-foreground hover:text-muted-foreground transition-colors"
							target="_blank"
							rel="noopener noreferrer"
						>
							Payload CMS
						</a>{" "}
						and{" "}
						<a
							href="https://nextjs.org"
							className="text-foreground hover:text-muted-foreground transition-colors"
							target="_blank"
							rel="noopener noreferrer"
						>
							Next.js
						</a>
						.
					</p>
				</div>
			</div>
		</footer>
	);
}
