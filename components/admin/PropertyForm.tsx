"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { upsertPropertyAction } from "@/app/actions/admin-properties";
import { ImageUploader } from "@/components/admin/ImageUploader";
import type {
  FairTag,
  FurnishingType,
  Property,
  PropertyImage,
  PropertyPurpose,
  PropertyStatus,
  PropertyType,
} from "@/lib/supabase/types";

const AMENITY_OPTIONS = [
  "Lift", "Covered Parking", "Power Backup", "Gym", "Clubhouse", "24x7 Security",
  "Kids Play Area", "Piped Gas", "Swimming Pool", "Private Lawn", "Home Theatre",
  "Servant Quarter", "Golf Membership", "Main Road Frontage", "Gated Township",
];

interface Props {
  property?: Property & { property_images: PropertyImage[] };
}

export function PropertyForm({ property }: Props) {
  const router = useRouter();
  const [propertyId, setPropertyId] = useState<string | undefined>(property?.id);
  const images = property?.property_images ?? [];

  const [title, setTitle] = useState(property?.title ?? "");
  const [type, setType] = useState<PropertyType>(property?.type ?? "FLAT");
  const [purpose, setPurpose] = useState<PropertyPurpose>(property?.purpose ?? "SALE");
  const [price, setPrice] = useState(property?.price?.toString() ?? "");
  const [locality, setLocality] = useState(property?.locality ?? "");
  const [city, setCity] = useState(property?.city ?? "Lucknow");
  const [sqft, setSqft] = useState(property?.sqft?.toString() ?? "");
  const [beds, setBeds] = useState(property?.beds?.toString() ?? "0");
  const [baths, setBaths] = useState(property?.baths?.toString() ?? "0");
  const [furnishing, setFurnishing] = useState<FurnishingType | "">(property?.furnishing ?? "");
  const [description, setDescription] = useState(property?.description ?? "");
  const [amenities, setAmenities] = useState<string[]>(property?.amenities ?? []);
  const [customAmenity, setCustomAmenity] = useState("");
  const [featured, setFeatured] = useState(property?.featured ?? false);
  const [status, setStatus] = useState<PropertyStatus>(property?.status ?? "ACTIVE");
  const [fairTag, setFairTag] = useState<FairTag>(property?.fair_tag ?? "FAIR");

  // Type-specific specs
  const specs = (property?.specs ?? {}) as Record<string, string>;
  const [floor, setFloor] = useState(specs.Floor ?? "");
  const [age, setAge] = useState(specs.Age ?? "");
  const [parking, setParking] = useState(specs.Parking ?? "");
  const [facing, setFacing] = useState(specs.Facing ?? "");
  const [reraId, setReraId] = useState(specs["RERA ID"] ?? "");
  const [dimensions, setDimensions] = useState(specs.Dimensions ?? "");
  const [roadWidth, setRoadWidth] = useState(specs["Road Width"] ?? "");
  const [approval, setApproval] = useState(specs.Approval ?? "");
  const [boundaryWall, setBoundaryWall] = useState(specs["Boundary Wall"] ?? "");

  const [submitting, setSubmitting] = useState(false);

  const isFlatLike = type === "FLAT" || type === "VILLA";
  const isPlot = type === "PLOT";

  function toggleAmenity(a: string) {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }

  function addCustomAmenity() {
    const trimmed = customAmenity.trim();
    if (trimmed && !amenities.includes(trimmed)) {
      setAmenities((prev) => [...prev, trimmed]);
    }
    setCustomAmenity("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !price || !locality.trim()) {
      toast.error("Title, price and locality are required.");
      return;
    }

    const builtSpecs: Record<string, string> = {};
    if (isFlatLike) {
      if (floor) builtSpecs.Floor = floor;
      if (age) builtSpecs.Age = age;
      if (parking) builtSpecs.Parking = parking;
      if (facing) builtSpecs.Facing = facing;
      if (reraId) builtSpecs["RERA ID"] = reraId;
    }
    if (isPlot) {
      if (dimensions) builtSpecs.Dimensions = dimensions;
      if (facing) builtSpecs.Facing = facing;
      if (roadWidth) builtSpecs["Road Width"] = roadWidth;
      if (approval) builtSpecs.Approval = approval;
      if (boundaryWall) builtSpecs["Boundary Wall"] = boundaryWall;
    }

    setSubmitting(true);
    const res = await upsertPropertyAction(
      {
        title: title.trim(),
        type,
        purpose,
        price: Number(price),
        locality: locality.trim(),
        city: city.trim(),
        sqft: sqft ? Number(sqft) : undefined,
        beds: isFlatLike ? Number(beds || 0) : 0,
        baths: isFlatLike ? Number(baths || 0) : 0,
        furnishing: isFlatLike ? (furnishing || null) : null,
        description: description.trim(),
        amenities,
        specs: builtSpecs,
        featured,
        status,
        fairTag,
      },
      propertyId
    );
    setSubmitting(false);

    if (!res.ok) {
      toast.error(res.error ?? "Could not save property");
      return;
    }

    if (!propertyId && res.id) {
      setPropertyId(res.id);
      toast.success("Listing published — now add photos below.");
      router.refresh();
      return;
    }

    toast.success("Listing updated.");
    router.push("/admin/properties");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl">
      <div className="bg-white border border-line rounded-[14px] p-6 mb-5">
        <h3 className="font-serif-brand text-xl mb-1">{property ? "Edit property" : "Add new property"}</h3>
        <p className="text-muted text-sm mb-4">New listings appear on the website instantly.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="text-[12.5px] font-semibold block mb-1">Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 2 BHK · Emerald Heights"
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            />
          </div>
          <div>
            <label className="text-[12.5px] font-semibold block mb-1">Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PropertyType)}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            >
              <option value="FLAT">Flat / Apartment</option>
              <option value="PLOT">Plot</option>
              <option value="VILLA">Villa / House</option>
              <option value="SHOP">Shop / Office</option>
            </select>
          </div>
          <div>
            <label className="text-[12.5px] font-semibold block mb-1">Purpose</label>
            <select
              value={purpose}
              onChange={(e) => setPurpose(e.target.value as PropertyPurpose)}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            >
              <option value="SALE">Sale</option>
              <option value="RENT">Rent</option>
            </select>
          </div>
          <div>
            <label className="text-[12.5px] font-semibold block mb-1">Price (₹) *</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="6200000"
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            />
          </div>
          <div>
            <label className="text-[12.5px] font-semibold block mb-1">Locality *</label>
            <input
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="Gomti Nagar"
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            />
          </div>
          <div>
            <label className="text-[12.5px] font-semibold block mb-1">City</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            />
          </div>
          <div>
            <label className="text-[12.5px] font-semibold block mb-1">Area (sqft)</label>
            <input
              type="number"
              value={sqft}
              onChange={(e) => setSqft(e.target.value)}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            />
          </div>

          {isFlatLike && (
            <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Bedrooms</label>
                <input
                  type="number"
                  value={beds}
                  onChange={(e) => setBeds(e.target.value)}
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Bathrooms</label>
                <input
                  type="number"
                  value={baths}
                  onChange={(e) => setBaths(e.target.value)}
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Furnishing</label>
                <select
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value as FurnishingType)}
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                >
                  <option value="">—</option>
                  <option value="UNFURNISHED">Unfurnished</option>
                  <option value="SEMI_FURNISHED">Semi-Furnished</option>
                  <option value="FURNISHED">Furnished</option>
                </select>
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Floor</label>
                <input
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  placeholder="7 of 12"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Age</label>
                <input
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="3 years"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Parking</label>
                <input
                  value={parking}
                  onChange={(e) => setParking(e.target.value)}
                  placeholder="1 Covered"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Facing</label>
                <input
                  value={facing}
                  onChange={(e) => setFacing(e.target.value)}
                  placeholder="East"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">RERA ID</label>
                <input
                  value={reraId}
                  onChange={(e) => setReraId(e.target.value)}
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
            </div>
          )}

          {isPlot && (
            <div className="sm:col-span-2 grid grid-cols-2 gap-3.5">
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Dimensions</label>
                <input
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="30 × 60 ft"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Facing</label>
                <input
                  value={facing}
                  onChange={(e) => setFacing(e.target.value)}
                  placeholder="North-East"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Road width</label>
                <input
                  value={roadWidth}
                  onChange={(e) => setRoadWidth(e.target.value)}
                  placeholder="30 ft"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Approval</label>
                <input
                  value={approval}
                  onChange={(e) => setApproval(e.target.value)}
                  placeholder="LDA Approved"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Boundary Wall</label>
                <input
                  value={boundaryWall}
                  onChange={(e) => setBoundaryWall(e.target.value)}
                  placeholder="Yes"
                  className="border border-line rounded-[9px] px-3 py-2.5 w-full"
                />
              </div>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="text-[12.5px] font-semibold block mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[12.5px] font-semibold block mb-2">Amenities</label>
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {AMENITY_OPTIONS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className={`px-3 py-1.5 rounded-full border text-xs font-medium transition ${
                    amenities.includes(a) ? "bg-navy text-white border-navy" : "bg-white border-line"
                  }`}
                >
                  {a}
                </button>
              ))}
              {amenities.filter((a) => !AMENITY_OPTIONS.includes(a)).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenity(a)}
                  className="px-3 py-1.5 rounded-full border text-xs font-medium bg-navy text-white border-navy"
                >
                  {a}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={customAmenity}
                onChange={(e) => setCustomAmenity(e.target.value)}
                placeholder="Add custom amenity"
                className="border border-line rounded-[9px] px-3 py-2 text-sm flex-1"
              />
              <button
                type="button"
                onClick={addCustomAmenity}
                className="bg-white border border-line rounded-[9px] px-3 py-2 text-sm"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <label className="text-[12.5px] font-semibold block mb-1">Fair-price tag</label>
            <select
              value={fairTag}
              onChange={(e) => setFairTag(e.target.value as FairTag)}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            >
              <option value="FAIR">✓ Fair price</option>
              <option value="ABOVE">▲ Above median</option>
            </select>
          </div>
          <div>
            <label className="text-[12.5px] font-semibold block mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PropertyStatus)}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            >
              <option value="ACTIVE">Active</option>
              <option value="SOLD">Sold</option>
              <option value="DRAFT">Draft</option>
            </select>
          </div>
          <div>
            <label className="text-[12.5px] font-semibold block mb-1">Featured?</label>
            <select
              value={featured ? "yes" : "no"}
              onChange={(e) => setFeatured(e.target.value === "yes")}
              className="border border-line rounded-[9px] px-3 py-2.5 w-full"
            >
              <option value="no">No</option>
              <option value="yes">★ Yes</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-2.5 mb-5">
        <button
          type="button"
          onClick={() => router.push("/admin/properties")}
          className="bg-white border border-line rounded-[10px] px-[18px] py-[11px] text-sm font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm"
        >
          {property ? "Save changes" : "Publish listing →"}
        </button>
      </div>

      {propertyId ? (
        <div className="bg-white border border-line rounded-[14px] p-6">
          <h3 className="font-serif-brand text-lg mb-1">Photos</h3>
          <p className="text-muted text-sm mb-4">
            Drag to reorder — the first photo is used as the primary image everywhere.
          </p>
          <ImageUploader propertyId={propertyId} initialImages={images} />
        </div>
      ) : (
        <p className="text-muted text-sm">Publish the listing first, then add photos.</p>
      )}
    </form>
  );
}
