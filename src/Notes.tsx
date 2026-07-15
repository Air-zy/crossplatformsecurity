import React from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, SafeAreaView, ScrollView } from 'react-native';
// SECURITY FIX (Insecure Data Storage): AsyncStorage stores data as
// plain, unencrypted text in a SQLite DB / plist file that is readable
// by anyone with device or backup access. Replaced with
// react-native-encrypted-storage, which encrypts values at rest using
// the Android Keystore / iOS Keychain.
import EncryptedStorage from 'react-native-encrypted-storage';
import Note from './components/Note';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TRootStackParamList } from './App';

export interface INote {
	title: string;
	text: string;
}

interface IProps {
}

interface IState {
	notes: INote[];
	newNoteTitle: string;
	newNoteEquation: string;
}

type TProps = NativeStackScreenProps<TRootStackParamList, 'Notes'> & IProps;

export default class Notes extends React.Component<TProps, IState> {
	constructor(props: Readonly<TProps>) {
		super(props);

		this.state = {
			notes: [],
			newNoteTitle: '',
			newNoteEquation: ''
		};

		this.onNoteTitleChange = this.onNoteTitleChange.bind(this);
		this.onNoteEquationChange = this.onNoteEquationChange.bind(this);
		this.addNote = this.addNote.bind(this);
	}

	public async componentDidMount() {
		const existing = await this.getStoredNotes();

		this.setState({ notes: existing });
	}

	public async componentWillUnmount() {
		this.storeNotes(this.state.notes);
	}

	// SECURITY FIX (Insecure Data Storage + Insecure Code Practice):
	// The original storage key was `notes-${username}-${password}`,
	// meaning the user's plain-text password was embedded directly in
	// the AsyncStorage key string (e.g. "notes-joe-secret"). Storage
	// keys are commonly visible in device logs, debugging tools, and
	// storage inspectors, so this leaked the password even though the
	// value itself wasn't touched. The key now uses only the username,
	// which is sufficient to namespace notes per user without exposing
	// any credential.
	private async getStoredNotes(): Promise<INote[]> {
		const key = 'notes-' + this.props.route.params.user.username;

		try {
			const value = await EncryptedStorage.getItem(key);

			if (value !== null) {
				return JSON.parse(value);
			} else {
				return [];
			}
		} catch (error) {
			console.error('Failed to retrieve notes:', error);
			return [];
		}
	}

	private async storeNotes(notes: INote[]) {
		const key = 'notes-' + this.props.route.params.user.username;
		const jsonValue = JSON.stringify(notes);

		try {
			// EncryptedStorage.setItem encrypts jsonValue before writing
			// it to disk, addressing the insecure data storage vulnerability
			// documented in the Security Assessment.
			await EncryptedStorage.setItem(key, jsonValue);
		} catch (error) {
			console.error('Failed to store notes:', error);
		}
	}

	private onNoteTitleChange(value: string) {
		this.setState({ newNoteTitle: value });
	}

	private onNoteEquationChange(value: string) {
		this.setState({ newNoteEquation: value });
	}

	private addNote() {
		const note: INote = {
			title: this.state.newNoteTitle,
			text: this.state.newNoteEquation
		};

		if (note.title === '' || note.text === '') {
			Alert.alert('Error', 'Title and equation cannot be empty.');
			return;
		}

		this.setState({ 
			notes: this.state.notes.concat(note),
			newNoteTitle: '',
			newNoteEquation: ''
		});
	}

	public render() {
		return (
			<SafeAreaView>
				<ScrollView contentInsetAdjustmentBehavior="automatic">
					<View style={styles.container}>
						<Text style={styles.title}>
							{'Math Notes: ' + this.props.route.params.user.username}
						</Text>
						<TextInput
							style={styles.titleInput}
							value={this.state.newNoteTitle}
							onChangeText={this.onNoteTitleChange}
							placeholder="Enter your title"
						/>
						<TextInput
							style={styles.textInput}
							value={this.state.newNoteEquation}
							onChangeText={this.onNoteEquationChange}
							placeholder="Enter your math equation"
						/>
						<Button title="Add Note" onPress={this.addNote} />

						<View style={styles.notes}>
							{this.state.notes.map((note, index) => (
								<Note key={index} title={note.title} text={note.text} />
							))}
						</View>
					</View>
				</ScrollView>
			</SafeAreaView>
		);
	}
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
	titleInput: {
		borderWidth: 1,
		borderColor: '#ccc',
		padding: 10,
		marginBottom: 10,
	},
	textInput: {
		borderWidth: 1,
		borderColor: '#ccc',
		padding: 10,
		marginBottom: 10,
	},
	notes: {
		marginTop: 15
	},
});