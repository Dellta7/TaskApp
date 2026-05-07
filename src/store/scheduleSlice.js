import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiClient } from '../api/client';

export const fetchSchedule = createAsyncThunk(
  'schedule/fetchSchedule',
  async ({ userId, from, to }, { rejectWithValue }) => {
    try {
      const res = await apiClient.get('/schedule', {
        params: { userId, from, to },
      });
      return res.data;
    } catch (err) {
      const server = err?.response?.data;
      const message =
        server?.message ||
        (server?.code ? `${server.code}: ${server.error || 'Error'}` : server?.error) ||
        err?.message ||
        'Request failed';
      return rejectWithValue(message);
    }
  }
);

const scheduleSlice = createSlice({
  name: 'schedule',
  initialState: {
    meta: null,
    items: [],
    loading: false,
    error: null,
    lastQuery: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSchedule.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.lastQuery = action.meta.arg;
      })
      .addCase(fetchSchedule.fulfilled, (state, action) => {
        state.loading = false;
        state.meta = action.payload?.meta ?? null;
        state.items = action.payload?.data ?? [];
      })
      .addCase(fetchSchedule.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || 'Request failed';
      });
  },
});

export default scheduleSlice.reducer;
