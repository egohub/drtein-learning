import { useRef, useState } from 'react';

/**
 * Form state for the account pages. `rules` maps each field to a function that returns an error key or
 * null. `send` runs only when every field passes; if it throws, `failure` holds the error's code.
 */
export function useForm({ initial, rules, send }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('editing');
  const [failure, setFailure] = useState(null);
  const formRef = useRef(null);

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => {
      const { type, files } = event.target;
      const value = type === 'file' ? files[0] ?? null : event.target.value;
      setValues((v) => ({ ...v, [name]: value }));
      // An error already on screen clears as soon as it's fixed. New ones wait for the submit.
      setErrors((e) => (e[name] ? { ...e, [name]: rules[name](value) } : e));
    },
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;
    const found = Object.fromEntries(Object.entries(rules).map(([name, rule]) => [name, rule(values[name])]));
    setErrors(found);
    setFailure(null);
    const firstInvalid = Object.keys(rules).find((name) => found[name]);
    if (firstInvalid) {
      formRef.current.elements[firstInvalid].focus();
      return;
    }
    setStatus('sending');
    try {
      await send(values);
      setStatus('done');
    } catch (error) {
      setFailure(error.code ?? 'network');
      setStatus('editing');
    }
  };

  return { values, field, status, failure, formProps: { ref: formRef, onSubmit, noValidate: true } };
}
