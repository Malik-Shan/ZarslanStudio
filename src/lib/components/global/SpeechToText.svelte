<script lang="ts">
  import { onMount } from 'svelte';
  import { Mic } from '@lucide/svelte';
  import { Toggle } from '#lib/components/ui/toggle/index.js';

  let { text = $bindable(null), class:ClassName }: { text?: string | null, class?:string } = $props();

  let listening = $state(false);
  let supported = $state(false);
  let errorMessage = $state('');

  let recognition: SpeechRecognition | null = null;

  onMount(() => {
    const SpeechRecognitionAPI =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) return;

    supported = true;

    recognition = new SpeechRecognitionAPI();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      listening = true;
      errorMessage = '';
    };

    recognition.onresult = (event) => {
      let transcript = '';

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      text = transcript;
    };

    recognition.onerror = (event) => {
      listening = false;

      switch (event.error) {
        case 'not-allowed':
        case 'service-not-allowed':
          errorMessage = 'Microphone permission denied.';
          break;

        case 'audio-capture':
          errorMessage = 'No microphone was found.';
          break;

        case 'network':
          errorMessage = 'Network error occurred.';
          break;

        case 'no-speech':
          errorMessage = 'No speech detected.';
          break;

        default:
          errorMessage = 'Speech recognition failed.';
      }
    };

    recognition.onend = () => {
      listening = false;
    };

    return () => {
      recognition?.abort();
      recognition = null;
    };
  });

  function startRecording() {
    if (!recognition || !supported) return;

    try {
      recognition.start();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'InvalidStateError') {
        return;
      }

      errorMessage = 'Unable to start speech recognition.';
    }
  }

  function stopRecording() {
    recognition?.stop();
  }

  function toggleRecording(pressed: boolean) {
    if (pressed) {
      startRecording();
    } else {
      stopRecording();
    }
  }
</script>

<Toggle
  pressed={listening}
  disabled={!supported}
  variant="outline"
  class={[listening && '', ClassName]}
  onPressedChange={toggleRecording}
  aria-label="Toggle mic input"
  title={!supported ? 'Speech recognition is not supported by your browser' : errorMessage}
>
  <Mic />
</Toggle>
