from turing_machine import TuringMachine

def run_test(plate, expected_accept):
    tm = TuringMachine(plate)
    steps = tm.run()
    final_state = steps[-1]['state']
    success = (final_state == 'halt_accept') == expected_accept
    
    print(f"Plate: {plate:<10} | Steps: {len(steps):<3} | Final State: {final_state:<12} | Expected: {'ACCEPT' if expected_accept else 'REJECT':<6} | Result: {'OK' if success else 'FAIL'}")

if __name__ == '__main__':
    print("--- VALID PLATES (EXPECT ACCEPT) ---")
    run_test('55AB123', True)
    run_test('34TR456', True)
    run_test('06AA789', True)
    run_test('35IZ350', True)
    run_test('01AD999', True)
    
    print("\n--- INVALID PLATES (EXPECT REJECT) ---")
    run_test('5AB123', False)      # short (length 6)
    run_test('555AB12', False)     # digit instead of letter at pos 2
    run_test('34A1234', False)     # missing letter at pos 3
    run_test('AB34123', False)     # incorrect order
    run_test('34AB12X', False)     # non-digit at pos 6
    run_test('55ab123', False)     # lowercase letters
    run_test('06AA7890', False)    # long (length 8)
