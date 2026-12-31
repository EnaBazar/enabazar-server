
import {
  getAllDistrict,
  getAllUpazila,
} from "bd-divisions-to-unions";

// বাংলাদেশের ৬৪ জেলার তালিকা
const districtData = getAllDistrict();

// জেলা অনুযায়ী উপজেলা
const upazilaData = getAllUpazila();

// সব বিভাগের জেলা একত্র করা
const districts = Object.values(districtData).flat();

// আগের AddAddress.jsx-এর সঙ্গে compatible data
export const bdLocations = Object.fromEntries(
  districts.map((district) => [
    district.title,
    (upazilaData[String(district.value)] || []).map(
      (upazila) => upazila.title
    ),
  ])
);

export default bdLocations;
