
import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL;

// Post Data
export const postData = async (url, formData) => {
  try {
    const response = await fetch(apiUrl + url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accesstoken")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    return await response.json();
  } catch (error) {
    return {
      success: false,
      error: true,
      message: error.message,
    };
  }
};

// Fetch Data
export const fetchDataFromApi = async (url) => {
  try {
    const response = await axios.get(apiUrl + url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accesstoken")}`,
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error) {
    return {
      error: true,
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    };
  }
};

// Upload Image
export const uploadImage = async (url, updatedData) => {
  try {
    const response = await axios.put(apiUrl + url, updatedData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accesstoken")}`,
        "Content-Type": "multipart/form-data",
      },
    });

    return response;
  } catch (error) {
    return {
      success: false,
      error: true,
      message: error.response?.data?.message || error.message,
    };
  }
};

// Upload Multiple Images
export const uploadImages = async (url, formData) => {
  try {
    const response = await axios.post(apiUrl + url, formData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accesstoken")}`,
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    return {
      success: false,
      error: true,
      message: error.response?.data?.message || error.message,
    };
  }
};

// Edit Data
export const editData = async (url, updatedData) => {
  try {
    const response = await axios.put(apiUrl + url, updatedData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accesstoken")}`,
        "Content-Type": "application/json",
      },
    });

    return response.data;
  } catch (error) {
    return {
      success: false,
      error: true,
      message:
        error.response?.data?.message ||
        error.message ||
        "Update Failed",
      status: error.response?.status,
      details: error.response?.data,
    };
  }
};

// Delete Image
export const deleteImages = async (url, image) => {
  try {
    const response = await axios.delete(apiUrl + url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accesstoken")}`,
        "Content-Type": "application/json",
      },
      data: { image },
    });

    return response.data;
  } catch (error) {
    throw error;
  }
};

// Delete Data
export const deleteData = async (url, image) => {
  try {
    const response = await axios.delete(apiUrl + url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accesstoken")}`,
        "Content-Type": "application/json",
      },
    });

    return response;
  } catch (error) {
    throw error;
  }
};

// Delete Multiple Data
export const deleteMultipleData = async (url, image) => {
  try {
    const response = await axios.delete(apiUrl + url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accesstoken")}`,
        "Content-Type": "application/json",
      },
    });

    return response;
  } catch (error) {
    throw error;
  }
};
