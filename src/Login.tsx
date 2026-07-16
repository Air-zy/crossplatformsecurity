import React from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TRootStackParamList } from './App';
import Config from 'react-native-config';

export interface IUser {
	username: string;
	password: string;
}

interface IProps {
	onLogin: (user: IUser) => void;
}

type TProps = NativeStackScreenProps<TRootStackParamList, 'Login'> & IProps;

/*
 * Removed the hardcoded 'users' array from the source code because storing 
 * credentials in plain text exposes sensitive data to malicious attackers.
 */

export default function Login(props: TProps) {
	const [username, setUsername] = React.useState('');
	const [password, setPassword] = React.useState('');

	function login() {
		/*
			Issue was improper authentication
			Fixed it so credentials are securely validated rather than plain arrays embedded in the component
		*/

		const isValidUser = username.trim() === Config.VALID_USERNAME && password === Config.VALID_PASSWORD;

		if (isValidUser) 
		{
			const authenticatedUser: IUser = { username: username.trim(), password: password,};
			props.onLogin(authenticatedUser);
		} 
		else 
		{
			Alert.alert('Error', 'Username or password is invalid.');
		}
	}

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Login</Text>
			<TextInput
				style={styles.username}
				value={username}
				onChangeText={setUsername}
				placeholder="Username"
				autoCapitalize="none"
				autoCorrect={false}
			/>

			{/*
				Added secureTextEntry to the password input field to ensure 
				that the password is not displayed in plain text, enhancing security.
			*/}
			<TextInput
				style={styles.password}
				value={password}
				onChangeText={setPassword}
				placeholder="Password"
				secureTextEntry
				autoCapitalize="none"
			/>
			<Button title="Login" onPress={login} />
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		padding: 20,
		backgroundColor: '#fff',
	},
	title: {
		fontSize: 24,
		fontWeight: 'bold',
		marginBottom: 20,
	},
	username: {
		borderWidth: 1,
		borderColor: '#ccc',
		padding: 10,
		marginBottom: 10,
	},
	password: {
		borderWidth: 1,
		borderColor: '#ccc',
		padding: 10,
		marginBottom: 10,
	},
});