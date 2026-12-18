import api from "./api";

export async function getDashboard() {
  return (await api.get("/dashboard/summary")).data;
}

export async function getCourses() {
  return (await api.get("/courses/manage")).data;
}

export async function getEnrollments() {
  return (await api.get("/enrollments/manage")).data;
}

export async function getStudents(page = 1, perPage = 5, filters = {}) {
  return (await api.get("/students/", { params: { page, per_page: perPage, ...filters } })).data;
}

export async function updateEnrollmentStatus(id, status) {
  return (await api.patch(`/enrollments/${id}/status`, { status })).data;
}

export const adminApi = {
  courses: () => api.get("/courses/manage").then((r) => r.data),
  coursesPage: (page = 1, perPage = 5, filters = {}) => api.get("/courses/manage/page", { params: { page, per_page: perPage, ...filters } }).then((r) => r.data),
  createCourse: (payload) => api.post("/courses/", payload).then((r) => r.data),
  updateCourse: (id, payload) => api.put(`/courses/${id}`, payload).then((r) => r.data),
  uploadCourseThumbnail: (id, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post(`/courses/${id}/thumbnail`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data);
  },
  deleteCourse: (id) => api.delete(`/courses/${id}`),
  trainers: () => api.get("/trainers/").then((r) => r.data),
  trainersPage: (page = 1, perPage = 5, filters = {}) => api.get("/trainers/page", { params: { page, per_page: perPage, ...filters } }).then((r) => r.data),
  createTrainer: (payload) => api.post("/trainers/", payload).then((r) => r.data),
  updateTrainer: (id, payload) => api.put(`/trainers/${id}`, payload).then((r) => r.data),
  deleteTrainer: (id) => api.delete(`/trainers/${id}`),
  registerStudent: (payload) => api.post("/students/register", payload).then((r) => r.data),
  createStudent: (payload) => api.post("/students/", payload).then((r) => r.data),
  updateStudent: (id, payload) => api.patch(`/students/${id}`, payload).then((r) => r.data),
  deleteStudent: (id) => api.delete(`/students/${id}`),
  certificates: () => api.get("/certificates/").then((r) => r.data),
  certificatesPage: (page = 1, perPage = 5, filters = {}) => api.get("/certificates/page", { params: { page, per_page: perPage, ...filters } }).then((r) => r.data),
  enrollmentsPage: (page = 1, perPage = 5, filters = {}) => api.get("/enrollments/manage/page", { params: { page, per_page: perPage, ...filters } }).then((r) => r.data),
  usersPage: (page = 1, perPage = 5, filters = {}) => api.get("/users/", { params: { page, per_page: perPage, ...filters } }).then((r) => r.data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  generateCertificate: (enrollmentId) => api.post(`/certificates/generate/${enrollmentId}`).then((r) => r.data),
  revokeCertificate: (id) => api.patch(`/certificates/${id}/revoke`).then((r) => r.data),
  createUser: (payload) => api.post("/users/", payload).then((r) => r.data),
  downloadCertificate: (id) => api.get(`/certificates/${id}/download`, { responseType: "blob" }).then((r) => r.data),
  organization: () => api.get("/organization/").then((r) => r.data),
  updateOrganization: (payload) => api.put("/organization/", payload).then((r) => r.data),
  uploadOrganizationLogo: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/organization/logo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data);
  },
  uploadOrganizationSignature: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/organization/signature", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then((r) => r.data);
  },
  deleteOrganizationSignature: () => api.delete("/organization/signature").then((r) => r.data),
};
