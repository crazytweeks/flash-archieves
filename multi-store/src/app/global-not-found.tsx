"use client";

import { Button } from "@heroui/button";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";
import { ThemeProviders } from "@repo/providers/providers";
import Link from "next/link";
import "../styles/globals.css";

export default function NotFound() {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<title>404 - Page Not Found</title>
				<meta
					name="description"
					content="The page you're looking for could not be found."
				/>
			</head>

			<body className="min-h-screen bg-gradient-to-br from-background via-background to-content1">
				<ThemeProviders>
					<div className="min-h-screen flex items-center justify-center p-4">
						<div className="w-full max-w-2xl">
							<Card className="backdrop-blur-sm bg-background/60 border border-divider shadow-2xl">
								<CardBody className="text-center p-8 md:p-12 items-center">
									{/* 404 Number with Animation */}
									<div className="relative mb-6">
										<h1 className="text-8xl md:text-9xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent select-none">
											404
										</h1>
										<div className="absolute inset-0 text-8xl md:text-9xl font-bold text-primary/10 animate-pulse">
											404
										</div>
									</div>

									{/* Status Chip */}
									<Chip
										color="danger"
										variant="flat"
										className="mb-6 animate-pulse align-middle justify-center items-center"
									>
										Page Not Found
									</Chip>

									{/* Main Message */}
									<h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
										Oops! We can't find that page
									</h2>

									<p className="text-foreground/70 text-lg mb-8 max-w-md mx-auto leading-relaxed">
										The page you're looking for doesn't exist or has been moved.
										Don't worry, it happens to the best of us.
									</p>

									<Divider className="mb-8" />

									{/* Action Buttons */}
									<div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
										<Button
											as={Link}
											href="/"
											color="primary"
											variant="solid"
											size="lg"
											className="min-w-32"
										>
											Go Home
										</Button>

										<Button
											as={Link}
											href="/contact"
											color="default"
											variant="bordered"
											size="lg"
											className="min-w-32"
										>
											Contact Us
										</Button>
									</div>

									{/* Help Text */}
									<div className="mt-8 pt-6 border-t border-divider">
										<p className="text-sm text-foreground/50">
											Need help? Try going back to the{" "}
											<Link
												href="/"
												className="text-primary hover:text-primary/80 underline underline-offset-2"
											>
												homepage
											</Link>{" "}
											or{" "}
											<button
												type="button"
												onClick={() => window.history.back()}
												className="text-primary hover:text-primary/80 underline underline-offset-2"
											>
												go back
											</button>
										</p>
									</div>
								</CardBody>
							</Card>

							{/* Decorative Elements */}
							<div className="absolute top-10 left-10 w-20 h-20 bg-primary/10 rounded-full blur-xl animate-pulse" />
							<div className="absolute bottom-10 right-10 w-16 h-16 bg-secondary/10 rounded-full blur-xl animate-pulse delay-1000" />
							<div className="absolute top-1/2 left-5 w-12 h-12 bg-success/10 rounded-full blur-xl animate-pulse delay-500" />
						</div>
					</div>
				</ThemeProviders>
			</body>
		</html>
	);
}
