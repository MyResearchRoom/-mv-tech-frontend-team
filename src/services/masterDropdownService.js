import API from './api';

// Must match the path where the master dropdown router is mounted in the backend (app.js).
const BASE_URL = '/masterDropdown';

const MasterDropdownService = {
  // POST /add -> returns the created row { id, typeCode, name, ... }
  addValue: async ({ typeCode, name }) => {
    const response = await API.post(`${BASE_URL}/add`, { typeCode, name });
    const payload = response.data;

    if (payload?.success === false || !payload?.data) {
      throw new Error(payload?.message || 'Unable to add option.');
    }

    return payload.data;
  },

  // GET /getAll?typeCode=X&limit=all for each type -> { TYPE_CODE: [{ id, name }] }
  getGroupedByType: async (typeCodes) => {
    const results = await Promise.all(
      typeCodes.map(async (typeCode) => {
        const response = await API.get(`${BASE_URL}/getAll`, {
          params: { typeCode, limit: 'all' },
        });
        const payload = response.data;

        if (payload?.success === false || !Array.isArray(payload?.data)) {
          throw new Error(payload?.message || 'Unable to load dropdown options.');
        }

        return [typeCode, payload.data.map(({ id, name }) => ({ id, name }))];
      })
    );

    return Object.fromEntries(results);
  },

  // DELETE /delete/:id -> { id }
  // The backend answers 404 if the value doesn't exist and 409 if it's used by
  // saved records. Axios throws for those, so callers read
  // error.response.data.message for the reason.
  deleteValue: async (id) => {
    const response = await API.delete(`${BASE_URL}/delete/${id}`);
    const payload = response.data;

    if (payload?.success === false) {
      throw new Error(payload?.message || 'Unable to delete option.');
    }

    return payload?.data;
  },
};

export default MasterDropdownService;