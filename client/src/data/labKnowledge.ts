export const labKnowledge = [
  {
    keywords: ["and gate", "74xx08", "and"],
    answer: `The 74xx08 is a Quad 2-input AND Gate.

What is an AND Gate?

An AND gate is a digital logic gate that only produces a HIGH (1) output when BOTH inputs are HIGH (1).

Truth Table

A   B   Output
0   0      0
0   1      0
1   0      0
1   1      1

Example:

If A = 1 and B = 0
Output = 0

If A = 1 and B = 1
Output = 1

This is because an AND gate requires every input to be HIGH before the output becomes HIGH.

In Lab 2, the 74xx08 IC contains four independent AND gates that are tested using the Analog Discovery and breadboard.`
  },

  {
    keywords: ["or gate", "74xx32", "or"],
    answer: `The 74xx32 is a Quad 2-input OR Gate.

An OR gate outputs HIGH whenever at least ONE input is HIGH.

Truth Table

A   B   Output
0   0      0
0   1      1
1   0      1
1   1      1

Example:

If A = 0 and B = 1
Output = 1

If A = 0 and B = 0
Output = 0`
  },

  {
    keywords: ["not gate", "74xx04", "inverter"],
    answer: `The 74xx04 is a Hex Inverter.

A NOT gate reverses its input.

Truth Table

Input   Output
0          1
1          0

Example:

Input = 1

Output = 0`
  },

  {
    keywords: ["truth table"],
    answer: `A truth table lists every possible combination of inputs and shows the resulting output of a logic gate.

Truth tables are used to verify that a digital circuit behaves correctly.`
  },

  {
    keywords: ["pin 14", "vcc", "power"],
    answer: `Pin 14 is VCC.

Connect Pin 14 to the +5 Volt power supply before testing the circuit.

Without VCC, the IC will not operate.`
  },

  {
    keywords: ["pin 7", "ground", "gnd"],
    answer: `Pin 7 is Ground (GND).

Connect Pin 7 to the ground rail on the breadboard.

Every logic IC requires both VCC and GND connections to function correctly.`
  },

  {
    keywords: ["analog discovery"],
    answer: `The Analog Discovery is the interface used during the Digital Logic labs.

It provides:

• Digital Inputs
• Digital Outputs
• Power Supply
• Signal Generation

The Analog Discovery communicates with the computer through the WaveForms software.`
  },

  {
    keywords: ["waveforms", "wave forms"],
    answer: `WaveForms is the software used to control the Analog Discovery.

Typical Lab Procedure

1. Open WaveForms
2. Open Static I/O
3. Enable the Power Supplies
4. Set VCC to +5V
5. Connect the breadboard
6. Toggle the digital switches
7. Observe the LEDs or outputs`
  }
];
