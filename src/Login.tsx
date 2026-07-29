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
import React from 'react';
import {View, Text, TextInput, Button, StyleSheet, Alert} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {TRootStackParamList} from './App';

export interface IUser {
  username: string;
  password: string;
}

interface IProps {
  onLogin: (user: IUser) => void;
}

type TProps = NativeStackScreenProps<TRootStackParamList, 'Login'> & IProps;

// airzy: mock users, shipped in the client bundle - readable by anyone who  unzips the app. Fine for local dev/demo only...
const users: IUser[] = [
  {username: 'joe', password: 'secret'},
  {username: 'bob', password: 'password'},
];

// alan: SECURITY FIX (Insufficient Input Validation): the username and password
// fields previously accepted any string of any length - empty input,
// thousands of characters, or symbols/whitespace-only values were all
// passed straight into the credential comparison. This let a user submit
// malformed or oversized input with no feedback, and any character in the
// username (including characters with meaning to other layers of the app,
// e.g. path separators or SQL/script-like sequences if this were ever
// wired to a real backend or a local DB query) would be accepted.
// USERNAME_PATTERN restricts usernames to letters, numbers and
// underscores only, which removes the characters an attacker could use
// for injection-style payloads (quotes, semicolons, angle brackets, etc.)
// and keeps the field predictable.
const USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;
const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 20;
const PASSWORD_MIN_LENGTH = 4;
const PASSWORD_MAX_LENGTH = 30;

// SECURITY FIX (Insufficient Input Validation): centralizes the
// validation rules so `login()` can reject bad input before it is ever
// compared against stored credentials, instead of relying on the
// TextInput alone. Returns a human-readable error message, or null if
// the input is valid.
function validateCredentials(
  username: string,
  password: string,
): string | null {
  const trimmedUsername = username.trim();

  if (
    trimmedUsername.length < USERNAME_MIN_LENGTH ||
    trimmedUsername.length > USERNAME_MAX_LENGTH
  ) {
    return `Username must be between ${USERNAME_MIN_LENGTH} and ${USERNAME_MAX_LENGTH} characters.`;
  }

  if (!USERNAME_PATTERN.test(trimmedUsername)) {
    return 'Username can only contain letters, numbers, and underscores.';
  }

  if (
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    return `Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`;
  }

  return null;
}

export default function Login(props: TProps) {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');

  function login() {
    // SECURITY FIX (Insufficient Input Validation): reject malformed
    // input up front so it never reaches the credential comparison
    // below. Without this, an empty, oversized, or symbol-laden
    // username/password would silently fall through to a "no match"
    // alert with no explanation of why, and could probe the app with
    // unexpected input.
    const validationError = validateCredentials(username, password);

    if (validationError) {
      Alert.alert('Invalid input', validationError);
      return;
    }

    const foundUser = users.find(
      user => username.trim() === user.username && password === user.password,
    );

    if (foundUser) {
      props.onLogin(foundUser);
    } else {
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
        // SECURITY FIX (Insufficient Input Validation): hard caps
        // the number of characters the field will even accept,
        // as a first line of defense before validateCredentials()
        // runs.
        maxLength={USERNAME_MAX_LENGTH}
      />
      <TextInput
        style={styles.password}
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
        autoCapitalize="none"
        // SECURITY FIX (Insufficient Input Validation): same
        // rationale as the username field above.
        maxLength={PASSWORD_MAX_LENGTH}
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