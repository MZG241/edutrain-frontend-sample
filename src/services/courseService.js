import api from "./api";

export const getCourses = async (params = {}) => {
  const response = await api.get("/courses/", { params });
  return response.data;
};

export const getCourseBySlug = async (slug) => {
  const response = await api.get(`/courses/slug/${encodeURIComponent(slug)}`);
  return response.data;
};

export const requestEnrollment = async (request) => {
  const response = await api.post("/enrollments/request", request);
  return response.data;
};

export const verifyCertificate = async (identifier) => {
  const response = await api.get(`/certificates/verify/${encodeURIComponent(identifier)}`);
  return response.data;
};

