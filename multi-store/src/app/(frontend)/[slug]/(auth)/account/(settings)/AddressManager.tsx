"use client";

import { Autocomplete, AutocompleteItem } from "@heroui/autocomplete";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Checkbox } from "@heroui/checkbox";
import { Chip } from "@heroui/chip";
import { Input, Textarea } from "@heroui/input";
import {
	Modal,
	ModalBody,
	ModalContent,
	ModalFooter,
	ModalHeader,
} from "@heroui/modal";
import { Select, SelectItem } from "@heroui/select";
import { Edit, MapPin, Plus, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useUserAddresses } from "@/hooks/useUserAddresses";
import {
	type City,
	type Country,
	fetchCities,
	fetchCountries,
	fetchStates,
	type State,
} from "@/lib/helpers/locationHelpers";
import type { Address } from "@/payload-types";

export function AddressManager() {
	const { addresses, isLoading, error, refetch } = useUserAddresses();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [editingAddress, setEditingAddress] = useState<Address | null>(null);
	const [saving, setSaving] = useState(false);
	const [deleteId, setDeleteId] = useState<string | null>(null);

	// Location state
	const [countries, setCountries] = useState<Country[]>([]);
	const [states, setStates] = useState<State[]>([]);
	const [cities, setCities] = useState<City[]>([]);

	// Selected values
	const [selectedCountry, setSelectedCountry] = useState<string>("");
	const [selectedState, setSelectedState] = useState<string>("");
	const [selectedCity, setSelectedCity] = useState<string>("");

	// Load countries on mount
	useEffect(() => {
		fetchCountries().then(setCountries);
	}, []);

	// Load states when country changes
	useEffect(() => {
		if (selectedCountry) {
			fetchStates(selectedCountry).then(setStates);
			// Reset state and city when country changes
			setSelectedState("");
			setSelectedCity("");
			setCities([]);
		} else {
			setStates([]);
			setCities([]);
		}
	}, [selectedCountry]);

	// Load cities when state changes
	useEffect(() => {
		if (selectedCountry && selectedState) {
			fetchCities(selectedCountry, selectedState).then(setCities);
			// Reset city when state changes
			setSelectedCity("");
		} else if (selectedCountry) {
			// Load all cities for country if no state selected
			fetchCities(selectedCountry).then(setCities);
		} else {
			setCities([]);
		}
	}, [selectedCountry, selectedState]);

	const handleAdd = () => {
		setEditingAddress(null);
		setSelectedCountry("");
		setSelectedState("");
		setSelectedCity("");
		setIsModalOpen(true);
	};

	const handleEdit = (address: Address) => {
		setEditingAddress(address);

		// Extract IDs from relationships
		const countryId =
			typeof address.address?.country === "string"
				? address.address.country
				: address.address?.country?.id || "";
		const stateId =
			typeof address.address?.state === "string"
				? address.address.state
				: address.address?.state?.id || "";
		const cityId =
			typeof address.address?.city === "string"
				? address.address.city
				: address.address?.city?.id || "";

		setSelectedCountry(countryId);
		setSelectedState(stateId);
		setSelectedCity(cityId);

		setIsModalOpen(true);
	};

	const handleDelete = async (addressId: string) => {
		if (!confirm("Are you sure you want to delete this address?")) {
			return;
		}

		setDeleteId(addressId);
		try {
			const res = await fetch(`/api/addresses/${addressId}`, {
				method: "DELETE",
				credentials: "include",
			});

			if (!res.ok) {
				throw new Error("Failed to delete address");
			}

			await refetch();
		} catch (err) {
			console.error("Delete error:", err);
			alert("Failed to delete address. Please try again.");
		} finally {
			setDeleteId(null);
		}
	};

	const handleSetDefault = async (addressId: string) => {
		try {
			// Just set this address as default - the hook will handle unsetting others
			const res = await fetch(`/api/addresses/${addressId}`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({ isDefault: true }),
			});

			if (!res.ok) {
				throw new Error("Failed to set default address");
			}

			await refetch();
		} catch (err) {
			console.error("Set default error:", err);
			alert("Failed to set default address. Please try again.");
		}
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setSaving(true);

		try {
			const form = e.currentTarget;
			const formData = new FormData(form);

			// Get user ID first
			const userRes = await fetch("/api/users/me", {
				credentials: "include",
			});

			if (!userRes.ok) {
				throw new Error("User not authenticated");
			}

			const userData = await userRes.json();
			const userId = userData.user?.id;

			if (!userId) {
				throw new Error("User ID not found");
			}

			// Build address payload with correct nested structure
			const addressData = {
				name: String(formData.get("name") || ""),
				user: userId,
				address: {
					line1: String(formData.get("line1") || ""),
					line2: String(formData.get("line2") || ""),
					postalCode: String(formData.get("postalCode") || ""),
					addressType: String(formData.get("addressType") || "shipping"),
					country: selectedCountry,
					state: selectedState,
					city: selectedCity,
				},
				isDefault: formData.get("isDefault") === "on",
				notes: String(formData.get("notes") || ""),
			};

			const url = editingAddress
				? `/api/addresses/${editingAddress.id}`
				: "/api/addresses";
			const method = editingAddress ? "PATCH" : "POST";

			const res = await fetch(url, {
				method,
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify(addressData),
			});

			if (!res.ok) {
				const errorData = await res.json();
				throw new Error(
					errorData.message ||
						errorData.errors?.[0]?.message ||
						"Failed to save address",
				);
			}

			await refetch();
			setIsModalOpen(false);
		} catch (err) {
			console.error("Save error:", err);
			alert(err instanceof Error ? err.message : "Failed to save address");
		} finally {
			setSaving(false);
		}
	};

	// Helper to display address
	const getAddressDisplay = (address: Address) => {
		const addr = address.address;
		if (!addr) return null;

		const country = typeof addr.country === "object" ? addr.country?.name : "";
		const state = typeof addr.state === "object" ? addr.state?.name : "";
		const city = typeof addr.city === "object" ? addr.city?.name : "";

		return {
			line1: addr.line1,
			line2: addr.line2,
			postalCode: addr.postalCode,
			city,
			state,
			country,
		};
	};

	if (isLoading) {
		return (
			<Card>
				<CardBody>Loading addresses…</CardBody>
			</Card>
		);
	}

	if (error) {
		return (
			<Card>
				<CardBody className="text-danger">{error}</CardBody>
			</Card>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-medium">Your Addresses</h3>
				<Button
					color="primary"
					startContent={<Plus className="h-4 w-4" />}
					onPress={handleAdd}
				>
					Add Address
				</Button>
			</div>

			{addresses.length === 0 ? (
				<Card>
					<CardBody className="text-center py-8">
						<MapPin className="h-16 w-16 text-default-300 mx-auto mb-4" />
						<h3 className="text-lg font-medium text-default-600 mb-2">
							No addresses saved
						</h3>
						<p className="text-default-400 text-sm mb-4">
							Add an address to make checkout faster
						</p>
						<Button
							color="primary"
							startContent={<Plus className="h-4 w-4" />}
							onPress={handleAdd}
						>
							Add Your First Address
						</Button>
					</CardBody>
				</Card>
			) : (
				<div className="grid gap-4 md:grid-cols-2">
					{addresses.map((address) => {
						const display = getAddressDisplay(address);
						if (!display) return null;

						return (
							<Card key={address.id} className="relative">
								<CardHeader className="flex items-center justify-between">
									<div className="flex items-center gap-2">
										<MapPin className="h-4 w-4 text-primary" />
										<span className="font-medium">{address.name}</span>
										{address.isDefault && (
											<Chip
												size="sm"
												color="success"
												startContent={<Star className="h-3 w-3" />}
											>
												Default
											</Chip>
										)}
									</div>
								</CardHeader>
								<CardBody className="space-y-3">
									<div className="text-sm text-default-600">
										<p>{display.line1}</p>
										{display.line2 && <p>{display.line2}</p>}
										<p>
											{display.city && `${display.city}, `}
											{display.state} {display.postalCode}
										</p>
										<p>{display.country}</p>
									</div>
									<div className="flex gap-2 pt-2 flex-wrap">
										{!address.isDefault && (
											<Button
												size="sm"
												variant="flat"
												startContent={<Star className="h-3 w-3" />}
												onPress={() => handleSetDefault(address.id)}
											>
												Set Default
											</Button>
										)}
										<Button
											size="sm"
											variant="flat"
											startContent={<Edit className="h-3 w-3" />}
											onPress={() => handleEdit(address)}
										>
											Edit
										</Button>
										<Button
											size="sm"
											variant="flat"
											color="danger"
											startContent={<Trash2 className="h-3 w-3" />}
											onPress={() => handleDelete(address.id)}
											isLoading={deleteId === address.id}
										>
											Delete
										</Button>
									</div>
								</CardBody>
							</Card>
						);
					})}
				</div>
			)}

			{/* Add/Edit Address Modal */}
			<Modal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				placement="center"
				size="3xl"
				scrollBehavior="inside"
			>
				<ModalContent>
					{(onClose) => (
						<form onSubmit={handleSubmit}>
							<ModalHeader>
								{editingAddress ? "Edit Address" : "Add New Address"}
							</ModalHeader>
							<ModalBody>
								<div className="space-y-4">
									<Input
										label="Label"
										name="name"
										placeholder="Home, Work, etc."
										defaultValue={editingAddress?.name || ""}
										isRequired
										description="A friendly name for this address"
									/>

									<Textarea
										label="Address Line 1"
										name="line1"
										defaultValue={editingAddress?.address?.line1 || ""}
										isRequired
										minRows={2}
										placeholder="Street address, P.O. box, etc."
									/>

									<Textarea
										label="Address Line 2"
										name="line2"
										defaultValue={editingAddress?.address?.line2 || ""}
										minRows={2}
										placeholder="Apartment, suite, unit, building, floor, etc."
									/>

									<div className="grid gap-4 md:grid-cols-2">
										<Input
											label="Postal Code"
											name="postalCode"
											defaultValue={editingAddress?.address?.postalCode || ""}
											isRequired
											placeholder="ZIP or postal code"
										/>

										<Select
											label="Address Type"
											name="addressType"
											defaultSelectedKeys={[
												editingAddress?.address?.addressType || "shipping",
											]}
											isRequired
										>
											<SelectItem key="shipping">Shipping</SelectItem>
											<SelectItem key="billing">Billing</SelectItem>
											<SelectItem key="both">Both</SelectItem>
										</Select>
									</div>

									<Autocomplete
										label="Country"
										placeholder="Search country"
										selectedKey={selectedCountry}
										onSelectionChange={(key) =>
											setSelectedCountry(key as string)
										}
										isRequired
										defaultItems={countries}
									>
										{(country) => (
											<AutocompleteItem key={country.id}>
												{country.name}
											</AutocompleteItem>
										)}
									</Autocomplete>

									<Autocomplete
										label="State/Province"
										placeholder="Select country first"
										selectedKey={selectedState}
										onSelectionChange={(key) => setSelectedState(key as string)}
										isRequired
										isDisabled={!selectedCountry}
										defaultItems={states}
									>
										{(state) => (
											<AutocompleteItem key={state.id}>
												{state.name}
											</AutocompleteItem>
										)}
									</Autocomplete>

									<Autocomplete
										label="City"
										placeholder="Select state first"
										selectedKey={selectedCity}
										onSelectionChange={(key) => setSelectedCity(key as string)}
										isRequired
										isDisabled={!selectedState}
										defaultItems={cities}
									>
										{(city) => (
											<AutocompleteItem key={city.id}>
												{city.name}
											</AutocompleteItem>
										)}
									</Autocomplete>

									<Textarea
										label="Notes"
										name="notes"
										defaultValue={editingAddress?.notes || ""}
										minRows={2}
										placeholder="Additional notes (e.g., delivery instructions)"
									/>

									<Checkbox
										name="isDefault"
										defaultSelected={editingAddress?.isDefault || false}
									>
										Set as default address
									</Checkbox>
								</div>
							</ModalBody>
							<ModalFooter>
								<Button variant="light" onPress={onClose}>
									Cancel
								</Button>
								<Button color="primary" type="submit" isLoading={saving}>
									{editingAddress ? "Update" : "Add"} Address
								</Button>
							</ModalFooter>
						</form>
					)}
				</ModalContent>
			</Modal>
		</div>
	);
}
