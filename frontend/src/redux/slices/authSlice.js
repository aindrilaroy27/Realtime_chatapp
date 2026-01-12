import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
	name: "auth",
	initialState: null,

	reducers: {

		// Save logged-in user data
		addAuth: (state, action) => {
			return action.payload; // { firstName, lastName, email, image, ... }
		},

		// Update user (used for updating name)
		updateUser: (state, action) => {
			if (!state) return state; // no user logged in

			return {
				...state,
				...action.payload, // update only the provided fields
			};
		},

		// Logout
		removeAuth: () => {
			return null;
		},
	},
});

export const { addAuth, updateUser, removeAuth } = authSlice.actions;
export default authSlice.reducer;
