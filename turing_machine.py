class TuringMachine:
    def __init__(self, tape_str, initial_state='q0', blank_symbol='_'):
        # If tape_str is empty, tape is just a blank
        self.tape = list(tape_str) if tape_str else [blank_symbol]
        self.head = 0
        self.state = initial_state
        self.blank = blank_symbol
        self.transitions = {}
        self.setup_transitions()

    def get_tape_symbol(self, pos):
        if pos < 0:
            return self.blank
        if pos >= len(self.tape):
            self.tape.extend([self.blank] * (pos - len(self.tape) + 1))
        return self.tape[pos]

    def set_tape_symbol(self, pos, val):
        if pos < 0:
            self.tape.insert(0, val)
            self.head += 1
        else:
            if pos >= len(self.tape):
                self.tape.extend([self.blank] * (pos - len(self.tape) + 1))
            self.tape[pos] = val

    def setup_transitions(self):
        digits = "0123456789"
        letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

        # q0: First digit
        for d in digits:
            self.transitions[('q0', d)] = ('q1', d, 'R')

        # q1: Second digit
        for d in digits:
            self.transitions[('q1', d)] = ('q2', d, 'R')

        # q2: First letter
        for l in letters:
            self.transitions[('q2', l)] = ('q3', l, 'R')

        # q3: Second letter
        for l in letters:
            self.transitions[('q3', l)] = ('q4', l, 'R')

        # q4: Third digit (1st of last three digits)
        for d in digits:
            self.transitions[('q4', d)] = ('q5', d, 'R')

        # q5: Fourth digit (2nd of last three digits)
        for d in digits:
            self.transitions[('q5', d)] = ('q6', d, 'R')

        # q6: Fifth digit (3rd of last three digits)
        for d in digits:
            self.transitions[('q6', d)] = ('q7', d, 'R')

        # q7: Accepts blank at the end (guarantees exactly 7 characters)
        self.transitions[('q7', self.blank)] = ('halt_accept', self.blank, 'R')

    def step(self):
        if self.state in ['halt_accept', 'halt_reject']:
            return False

        current_symbol = self.get_tape_symbol(self.head)
        transition_key = (self.state, current_symbol)

        if transition_key not in self.transitions:
            self.state = 'halt_reject'
            return False

        next_state, write_symbol, movement = self.transitions[transition_key]
        self.set_tape_symbol(self.head, write_symbol)
        
        if movement == 'R':
            self.head += 1
        elif movement == 'L':
            self.head -= 1
            
        self.state = next_state
        return True

    def run(self, max_steps=100):
        steps = []
        steps.append({
            'tape': ''.join(self.tape),
            'head': self.head,
            'state': self.state,
            'read': self.get_tape_symbol(self.head),
            'write': '',
            'move': '',
            'next_state': ''
        })
        
        count = 0
        while self.state not in ['halt_accept', 'halt_reject'] and count < max_steps:
            current_symbol = self.get_tape_symbol(self.head)
            transition_key = (self.state, current_symbol)
            
            if transition_key not in self.transitions:
                steps[-1]['write'] = 'REJECT'
                steps[-1]['move'] = '-'
                steps[-1]['next_state'] = 'halt_reject'
                self.state = 'halt_reject'
                break
                
            next_state, write_symbol, movement = self.transitions[transition_key]
            steps[-1]['write'] = write_symbol
            steps[-1]['move'] = movement
            steps[-1]['next_state'] = next_state
            
            self.set_tape_symbol(self.head, write_symbol)
            if movement == 'R':
                self.head += 1
            elif movement == 'L':
                self.head -= 1
            self.state = next_state
            
            steps.append({
                'tape': ''.join(self.tape),
                'head': self.head,
                'state': self.state,
                'read': self.get_tape_symbol(self.head),
                'write': '',
                'move': '',
                'next_state': ''
            })
            count += 1
            
        return steps
