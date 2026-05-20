"use client";
import { Button } from "@heroui/button";
import type { Form as FormType } from "@payloadcms/plugin-form-builder/types";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import RichText from "@/components/RichText";
import { getClientSideURL } from "@/utils/getURL";
import { buildInitialFormState } from "./buildInitialFormState";
import { fields } from "./fields";

export type Value = unknown;

export interface Property {
	[key: string]: Value;
}

export interface Data {
	[key: string]: Property | Property[];
}

export type FormBlockType = {
	blockName?: string;
	blockType?: "formBlock";
	enableIntro?: boolean;
	form: FormType;
	introContent?: SerializedEditorState;
};

export const FormBlock: React.FC<
	{
		id?: string;
	} & FormBlockType
> = (props) => {
	const {
		enableIntro,
		form: formFromProps,
		form: {
			id: formID,
			confirmationMessage,
			confirmationType,
			redirect,
			submitButtonLabel,
		} = {},
		introContent,
	} = props;

	const formMethods = useForm({
		defaultValues: buildInitialFormState(formFromProps.fields ?? []),
	});
	const {
		control,
		formState: { errors },
		handleSubmit,
		register,
	} = formMethods;

	const [isLoading, setIsLoading] = useState(false);
	const [hasSubmitted, setHasSubmitted] = useState<boolean>();
	const [error, setError] = useState<
		{ message: string; status?: string } | undefined
	>();
	const router = useRouter();

	const onSubmit = useCallback(
		(data: Data) => {
			let loadingTimerID: ReturnType<typeof setTimeout>;
			const submitForm = async () => {
				setError(undefined);

				const dataToSend = Object.entries(data).map(([name, value]) => ({
					field: name,
					value,
				}));

				// delay loading indicator by 1s
				loadingTimerID = setTimeout(() => {
					setIsLoading(true);
				}, 1000);

				try {
					const req = await fetch(
						`${getClientSideURL()}/api/form-submissions`,
						{
							body: JSON.stringify({
								form: formID,
								submissionData: dataToSend,
							}),
							headers: {
								"Content-Type": "application/json",
							},
							method: "POST",
						},
					);

					const res = await req.json();

					clearTimeout(loadingTimerID);

					if (req.status >= 400) {
						setIsLoading(false);

						setError({
							message: res.errors?.[0]?.message || "Internal Server Error",
							status: res.status,
						});

						return;
					}

					setIsLoading(false);
					setHasSubmitted(true);

					if (confirmationType === "redirect" && redirect) {
						const { url } = redirect;

						const redirectUrl = url;

						if (redirectUrl) router.push(redirectUrl);
					}
				} catch (err) {
					console.warn(err);
					setIsLoading(false);
					setError({
						message: "Something went wrong.",
					});
				}
			};

			void submitForm();
		},
		[router, formID, redirect, confirmationType],
	);

	if (!fields) return null; // just to satisfy the linter

	return (
		<div className="w-fit max-w-full mx-auto">
			{enableIntro && introContent && !hasSubmitted && (
				<RichText
					className="mb-8 lg:mb-12"
					data={introContent}
					enableGutter={false}
				/>
			)}
			<div className="p-4 lg:p-6 border  rounded-[0.8rem]">
				<FormProvider {...formMethods}>
					{!isLoading && hasSubmitted && confirmationType === "message" && (
						<RichText data={confirmationMessage} />
					)}
					{isLoading && !hasSubmitted && <p>Loading, please wait...</p>}
					{error && (
						<div>{`${error.status || "500"}: ${error.message || ""}`}</div>
					)}
					{!hasSubmitted && (
						<form id={formID} onSubmit={handleSubmit(onSubmit)}>
							<div className="mb-4 last:mb-0">
								{formFromProps?.fields?.map((field, index) => {
									// biome-ignore lint/suspicious/noExplicitAny: FIXME: Low
									const Field: React.FC<any> =
										fields?.[field.blockType as keyof typeof fields];
									if (Field) {
										return (
											// biome-ignore lint/suspicious/noArrayIndexKey: Multiple fields may have same type.
											<div className="mb-6 last:mb-0" key={index}>
												<Field
													form={formFromProps}
													{...field}
													{...formMethods}
													control={control}
													errors={errors}
													register={register}
												/>
											</div>
										);
									}
									return null;
								})}
							</div>

							<Button
								color="primary"
								form={formID}
								type="submit"
								variant="shadow"
								fullWidth
								isLoading={isLoading}
								isDisabled={isLoading}
							>
								{submitButtonLabel}
							</Button>
						</form>
					)}
				</FormProvider>
			</div>
		</div>
	);
};
