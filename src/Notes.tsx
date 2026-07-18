import React from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  SafeAreaView,
  ScrollView,
} from 'react-native';
//alan: SECURITY FIX (Insecure Data Storage): AsyncStorage stores data as
// plain, unencrypted text in a SQLite DB / plist file that is readable
// by anyone with device or backup access. Replaced with
// react-native-encrypted-storage, which encrypts values at rest using
// the Android Keystore / iOS Keychain.
import EncryptedStorage from 'react-native-encrypted-storage';
import Note from './components/Note';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {TRootStackParamList} from './App';

export interface INote {
  title: string;
  text: string;
}

interface IProps {}

interface IState {
  notes: INote[];
  newNoteTitle: string;
  newNoteEquation: string;
}

type TProps = NativeStackScreenProps<TRootStackParamList, 'Notes'> & IProps;

// SECURITY FIX (Code Injection Prevention + Insufficient Input Validation):
// the equation field is meant to hold a math expression only. Previously
// it accepted any string with no restriction at all, so a user could
// store HTML/script fragments, SQL-like strings, or arbitrarily long
// text disguised as an "equation". If this value were ever rendered as
// HTML, passed to a template engine, evaluated, or forwarded to a
// backend/database, that unrestricted text would be a code-injection
// vector. EQUATION_PATTERN restricts the field to digits, the four basic
// operators, decimal points, parentheses and whitespace - i.e. only
// characters a real math expression needs - which removes angle
// brackets, quotes, semicolons and letters that injection payloads rely
// on.
const EQUATION_PATTERN = /^[0-9+\-*/().\s]+$/;
const TITLE_MAX_LENGTH = 60;
const EQUATION_MAX_LENGTH = 40;

// SECURITY FIX (Insufficient Input Validation): centralizes the note
// validation rules so `addNote()` can reject bad input before it is
// ever written to encrypted storage. Returns a human-readable error
// message, or null if the input is valid.
function validateNote(title: string, equation: string): string | null {
  if (title.trim().length === 0 || equation.trim().length === 0) {
    return 'Title and equation cannot be empty.';
  }

  if (title.length > TITLE_MAX_LENGTH) {
    return `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`;
  }

  if (equation.length > EQUATION_MAX_LENGTH) {
    return `Equation must be ${EQUATION_MAX_LENGTH} characters or fewer.`;
  }

  if (!EQUATION_PATTERN.test(equation)) {
    return 'Equation can only contain numbers, spaces, and the operators + - * / ( ) .';
  }

  return null;
}

export default class Notes extends React.Component<TProps, IState> {
  constructor(props: Readonly<TProps>) {
    super(props);

    this.state = {
      notes: [],
      newNoteTitle: '',
      newNoteEquation: '',
    };

    this.onNoteTitleChange = this.onNoteTitleChange.bind(this);
    this.onNoteEquationChange = this.onNoteEquationChange.bind(this);
    this.addNote = this.addNote.bind(this);
  }

  public async componentDidMount() {
    const existing = await this.getStoredNotes();

    this.setState({notes: existing});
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
    this.setState({newNoteTitle: value});
  }

  private onNoteEquationChange(value: string) {
    this.setState({newNoteEquation: value});
  }

  private addNote() {
    // SECURITY FIX (Code Injection Prevention + Insufficient Input
    // Validation): validate the raw title/equation before they are
    // ever added to state (and subsequently persisted to encrypted
    // storage in componentWillUnmount). This stops non-math,
    // oversized, or empty input from being stored or displayed at
    // all, rather than trying to sanitize it after the fact.
    const validationError = validateNote(
      this.state.newNoteTitle,
      this.state.newNoteEquation,
    );

    if (validationError) {
      Alert.alert('Invalid input', validationError);
      return;
    }

    const note: INote = {
      title: this.state.newNoteTitle,
      text: this.state.newNoteEquation,
    };

    this.setState({
      notes: this.state.notes.concat(note),
      newNoteTitle: '',
      newNoteEquation: '',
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
              // SECURITY FIX (Insufficient Input Validation): hard
              // caps the number of characters the field will even
              // accept, as a first line of defense before
              // validateNote() runs on submit.
              maxLength={TITLE_MAX_LENGTH}
            />
            <TextInput
              style={styles.textInput}
              value={this.state.newNoteEquation}
              onChangeText={this.onNoteEquationChange}
              placeholder="Enter your math equation"
              // SECURITY FIX (Code Injection Prevention +
              // Insufficient Input Validation): caps length here;
              // character-set restriction is enforced in
              // validateNote() so the user gets a clear error
              // message instead of silently-dropped keystrokes.
              maxLength={EQUATION_MAX_LENGTH}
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
    marginTop: 15,
  },
});
