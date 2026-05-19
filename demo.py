import os
import sys
import json
import time
import requests
import urllib.parse
import subprocess

# ADB Mobile Automation Helpers
def check_adb_device():
    try:
        res = subprocess.run(["adb", "devices"], capture_output=True, text=True, timeout=3)
        lines = res.stdout.strip().split("\n")
        devices = [line for line in lines[1:] if line.strip() and "device" in line and not line.startswith("*")]
        return len(devices) > 0
    except Exception:
        return False

def send_mobile_deeplink(route):
    url = f"khidmataiapp://{route}"
    subprocess.run(["adb", "shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

# Terminal colors
BLUE = "\033[94m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
RED = "\033[91m"
BOLD = "\033[1m"
CYAN = "\033[96m"
WHITE = "\033[97m"
RESET = "\033[0m"

API_BASE_URL = "http://localhost:8000"

def clear_screen():
    os.system("cls" if os.name == "nt" else "clear")

def typewriter_print(text, color=RESET, delay=0.01, end="\n"):
    sys.stdout.write(color)
    for char in text:
        sys.stdout.write(char)
        sys.stdout.flush()
        time.sleep(delay)
    sys.stdout.write(RESET + end)

def print_banner():
    clear_screen()
    print(BLUE + BOLD + "============================= =" + RESET)
    print(GREEN + BOLD + "                Fixify Service Orchestrator           " + RESET)
    print(GREEN + "      Pakistan ki ghair rasmi maeashat ka smart hal      " + RESET)
    print(BLUE + BOLD + "==========================================================" + RESET)
    print(WHITE + " Live Demo Client — Agentic Pipeline & Backend Simulator " + RESET)
    print(BLUE + "==========================================================" + RESET)
    print()

def press_enter_to_continue(message="Press Enter to proceed..."):
    input(f"\n{CYAN}{message}{RESET}")

def main():
    print_banner()

    adb_active = check_adb_device()
    if adb_active:
        typewriter_print("[Mobile Link] Connected to active Android device. Screens will sync automatically!", GREEN + BOLD)
    else:
        typewriter_print("[Mobile Link] No active Android device found. Terminal simulation only.", YELLOW)
    print()

    # Step 1: User Request
    typewriter_print("[Step 1] Enter your service request (multilingual support):", BOLD)
    default_prompt = "AC bilkul kaam nahi kar raha, kal subah G-13 mein technician chahiye, sasta ho"
    typewriter_print(f"Default: \"{default_prompt}\"", YELLOW)
    user_input = input(f"{CYAN}Your request (or press Enter for default): {RESET}").strip()
    if not user_input:
        user_input = default_prompt

    print()
    typewriter_print(f"Processing request: '{user_input}'...", BLUE)
    typewriter_print("Invoking Agent Orchestration Pipeline (Intent -> Matching -> Pricing)...", BLUE)
    
    # Sync with mobile
    if adb_active:
        send_mobile_deeplink(f"intent?query={urllib.parse.quote(user_input)}")
    
    # Call backend
    try:
        response = requests.post(f"{API_BASE_URL}/request", json={
            "user_input": user_input,
            "user_id": "USR-HACKATHON-01"
        })
        if response.status_code != 200:
            typewriter_print(f"Server Error ({response.status_code}): {response.text}", RED)
            return
        data = response.json()
    except Exception as e:
        typewriter_print(f"Connection failed: {e}. Is FastAPI running on port 8000?", RED)
        return

    # Check for Fallback / Clarification
    if data.get("status") == "needs_clarification":
        print_banner()
        typewriter_print("[!] AGT-07 FALLBACK TRIGGERED: LOW CONFIDENCE / AMBIGUOUS REQUEST", RED + BOLD)
        typewriter_print(f"Clarifying Question: {data.get('clarifying_question')}", YELLOW)
        user_clarification = input(f"{CYAN}Provide clarification: {RESET}").strip()
        typewriter_print("\nRe-invoking pipeline with clarification...", BLUE)
        try:
            response = requests.post(f"{API_BASE_URL}/request", json={
                "user_input": f"{user_input} ({user_clarification})",
                "user_id": "USR-HACKATHON-01"
            })
            if response.status_code != 200:
                typewriter_print(f"Server Error: {response.text}", RED)
                return
            data = response.json()
        except Exception as e:
            typewriter_print(f"Connection failed: {e}", RED)
            return

    # Check again if still needs clarification
    if data.get("status") == "needs_clarification":
        print_banner()
        typewriter_print("[!] AGT-07 FALLBACK TRIGGERED: REQUEST STILL AMBIGUOUS", RED + BOLD)
        typewriter_print(f"Clarifying Question: {data.get('clarifying_question')}", YELLOW)
        typewriter_print("Demo stopped because the request remains ambiguous.", WHITE)
        return

    # Check for empty providers
    if data.get("status") == "no_providers":
        print_banner()
        typewriter_print("[!] AGT-07 FALLBACK TRIGGERED: NO PROVIDERS FOUND IN RADIUS", RED + BOLD)
        typewriter_print(f"Agent Message: {data.get('message')}", YELLOW)
        typewriter_print("No matching service providers currently exist for this category/location combination.", WHITE)
        return

    # Step 2: Display Intent Extraction
    print()
    print(YELLOW + BOLD + "==========================================================" + RESET)
    print(YELLOW + BOLD + "         AGT-01 INTENT EXTRACTION LOG (PLAN MODE)         " + RESET)
    print(YELLOW + BOLD + "==========================================================" + RESET)
    intent = data.get("intent", {})
    print(f"{BOLD}Detected Service:{RESET}     {intent.get('service_type')}")
    print(f"{BOLD}Detected Location:{RESET}    {intent.get('location')}")
    print(f"{BOLD}Preferred Time:{RESET}       {intent.get('time')}")
    print(f"{BOLD}Urgency Level:{RESET}        {intent.get('urgency_level')}")
    print(f"{BOLD}Budget Sensitivity:{RESET}   {intent.get('budget_sensitivity')}")
    conf = intent.get('confidence_score')
    conf_str = f"{conf * 100:.0f}%" if conf is not None else "N/A"
    print(f"{BOLD}Confidence Score:{RESET}     {conf_str}")
    print(YELLOW + "----------------------------------------------------------" + RESET)
    print(f"{YELLOW}Trace File Created:{RESET}  Fixify-agents/traces/{data.get('agent_trace_id')}.json")
    print(YELLOW + "==========================================================" + RESET)

    press_enter_to_continue("Press Enter to view Matching & Dynamic Pricing results...")

    # Sync with mobile
    if adb_active:
        send_mobile_deeplink(f"matching?service={urllib.parse.quote(intent.get('service_type', ''))}&location={urllib.parse.quote(intent.get('location', ''))}&traceId={data.get('agent_trace_id', '')}")

    # Step 3: Display Matching Providers
    print_banner()
    print(GREEN + BOLD + "==========================================================" + RESET)
    print(GREEN + BOLD + "       AGT-02 MATCHING & AGT-03 DYNAMIC PRICING RESULTS   " + RESET)
    print(GREEN + BOLD + "==========================================================" + RESET)
    
    providers = data.get("providers", [])
    if not providers:
        typewriter_print("No providers found.", RED)
        return

    for idx, p in enumerate(providers, 1):
        print(f"\n{GREEN}{BOLD}[Provider Option #{idx}] — {p.get('name')}{RESET}")
        print(f"  {BOLD}Rating:{RESET}          [Star] {p.get('rating')} ({p.get('reviews_count')} reviews)")
        print(f"  {BOLD}Location:{RESET}        [Area] {p.get('area')} ({p.get('distance_km')} km away)")
        print(f"  {BOLD}Estimated Arrival:{RESET} [ETA] {p.get('travel_time_min')} mins")
        print(f"  {BOLD}Dynamic Quote:{RESET}    [Quote] {GREEN}{BOLD}{p.get('quote_pkr')} PKR{RESET}")
        
        breakdown = p.get("quote_breakdown", {})
        print(f"  {BOLD}Quote Breakdown:{RESET}  Base Rate ({breakdown.get('base_rate')} PKR) "
              f"+ Urgency (+{breakdown.get('urgency')} PKR) "
              f"+ Distance Surcharge (+{breakdown.get('distance')} PKR) "
              f"+ Discount ({breakdown.get('discount')} PKR)")
        print(f"  {BOLD}Match Score:{RESET}      {p.get('match_score') * 100:.0f}%")
        
        # AGENT REASONING BANNER (Mandatory UX Element)
        print(YELLOW + "  +-------------------------------------------------------")
        print(f"  | {YELLOW}{BOLD}AGENT REASONING:{RESET} {p.get('reasoning')}")
        print(YELLOW + "  +-------------------------------------------------------" + RESET)

    print()
    print(GREEN + "==========================================================" + RESET)
    
    # Step 4: Book Provider
    while True:
        selection = input(f"{CYAN}Select provider to book (1-{len(providers)}) or 'c' to cancel: {RESET}").strip()
        if selection.lower() == 'c':
            typewriter_print("Demo cancelled.", RED)
            return
        try:
            sel_idx = int(selection) - 1
            if 0 <= sel_idx < len(providers):
                selected_provider = providers[sel_idx]
                break
        except ValueError:
            pass
        print(f"{RED}Invalid selection. Please enter a number between 1 and {len(providers)}.{RESET}")

    typewriter_print(f"\nBooking {selected_provider.get('name')} for slot 10:00 AM...", BLUE)
    
    try:
        book_res = requests.post(f"{API_BASE_URL}/book", json={
            "provider_id": selected_provider.get("provider_id"),
            "slot": "10:00 AM",
            "quote_pkr": selected_provider.get("quote_pkr"),
            "user_id": "USR-HACKATHON-01"
        })
        if book_res.status_code != 200:
            typewriter_print(f"Booking failed: {book_res.text}", RED)
            return
        booking_data = book_res.json()
    except Exception as e:
        typewriter_print(f"Booking connection failed: {e}", RED)
        return

    # Sync with mobile
    if adb_active:
        send_mobile_deeplink(f"booking?providerId={urllib.parse.quote(selected_provider.get('provider_id', ''))}&providerName={urllib.parse.quote(selected_provider.get('name', ''))}&quote={str(selected_provider.get('quote_pkr', ''))}&service={urllib.parse.quote(intent.get('service_type', ''))}&location={urllib.parse.quote(intent.get('location', ''))}")

    # Step 5: Booking Confirmed & Follow-Up Simulation
    print_banner()
    print(GREEN + BOLD + "==========================================================" + RESET)
    print(GREEN + BOLD + "          AGT-04 BOOKING CONFIRMED & RECEIPT              " + RESET)
    print(GREEN + BOLD + "==========================================================" + RESET)
    receipt = booking_data.get("receipt", {})
    booking_id = booking_data.get("booking_id")
    print(f"{BOLD}Booking ID:{RESET}          {booking_id}")
    print(f"{BOLD}Provider Name:{RESET}       {receipt.get('provider_name')}")
    print(f"{BOLD}Service Slot:{RESET}        {receipt.get('slot')}")
    print(f"{BOLD}Confirmed Quote:{RESET}     {receipt.get('quote_pkr')} PKR")
    print(f"{BOLD}Status:{RESET}              {GREEN}{BOLD}{booking_data.get('status').upper()}{RESET}")
    print(f"{BOLD}Reminder Scheduled:{RESET}  {booking_data.get('reminder_time')}")
    print(f"{BOLD}Agent Trace ID:{RESET}      {receipt.get('agent_trace_id')}")
    print(GREEN + "==========================================================" + RESET)

    press_enter_to_continue("Press Enter to simulate AGT-05 Follow-Up Agent & Tracking status...")

    # Sync with mobile
    if adb_active:
        send_mobile_deeplink(f"status?bookingId={booking_id}")

    # Poll status
    print_banner()
    print(BLUE + BOLD + "==========================================================" + RESET)
    print(BLUE + BOLD + "          AGT-05 FOLLOW-UP AGENT SIMULATION & ETA         " + RESET)
    print(BLUE + BOLD + "==========================================================" + RESET)
    
    try:
        status_res = requests.get(f"{API_BASE_URL}/status/{booking_id}")
        status_data = status_res.json()
        
        typewriter_print(f"Tracking booking {booking_id} en-route updates...", CYAN)
        time.sleep(1)
        for update in status_data.get("updates", []):
            clean_update = update.replace("✓", "[Done]").replace("ℹ️", "[Info]")
            typewriter_print(f"  [Info] {clean_update}", GREEN)
            time.sleep(0.8)
        
        typewriter_print(f"\nETA for technician arrival: {status_data.get('provider_eta_min')} minutes", YELLOW + BOLD)
    except Exception as e:
        typewriter_print(f"Failed to fetch status: {e}", RED)
        return

    print(BLUE + "==========================================================" + RESET)
    
    press_enter_to_continue("Press Enter to complete service and submit user feedback...")

    # Sync with mobile
    if adb_active:
        send_mobile_deeplink(f"feedback?bookingId={booking_id}")

    # Step 6: Feedback & Rating
    print_banner()
    print(GREEN + BOLD + "==========================================================" + RESET)
    print(GREEN + BOLD + "                 SUBMIT SERVICE FEEDBACK                  " + RESET)
    print(GREEN + BOLD + "==========================================================" + RESET)
    
    while True:
        rating_str = input(f"{CYAN}Rate service (1.0 to 5.0): {RESET}").strip()
        try:
            rating = float(rating_str)
            if 1.0 <= rating <= 5.0:
                break
        except ValueError:
            pass
        print(f"{RED}Invalid rating. Enter a decimal between 1.0 and 5.0.{RESET}")

    comment = input(f"{CYAN}Enter review comments: {RESET}").strip()
    
    typewriter_print("\nSubmitting feedback to recalculate provider reputation...", BLUE)
    try:
        feedback_res = requests.post(f"{API_BASE_URL}/feedback", json={
            "booking_id": booking_id,
            "rating": rating,
            "comment": comment
        })
        feedback_data = feedback_res.json()
        typewriter_print(f"Success! Provider's updated average rating is now: [Star] {feedback_data.get('provider_new_rating')}", GREEN + BOLD)
    except Exception as e:
        typewriter_print(f"Feedback submission failed: {e}", RED)
        return

    print(GREEN + "==========================================================" + RESET)

    press_enter_to_continue("Press Enter to simulate AGT-06 Dispute Agent resolution...")

    # Sync with mobile
    if adb_active:
        send_mobile_deeplink(f"dispute?bookingId={booking_id}")

    # Step 7: Dispute Agent Simulation
    print_banner()
    print(RED + BOLD + "==========================================================" + RESET)
    print(RED + BOLD + "          AGT-06 DISPUTE AGENT DECISION TREE RESOLUTION   " + RESET)
    print(RED + BOLD + "==========================================================" + RESET)
    print("Simulating a dispute complaint for this service completion.")
    print("Available dispute scenarios:")
    print("  1. quality (Complaint regarding bad service quality)")
    print("  2. price_disagreement (Charges did not align with final quote)")
    print("  3. no_show (Technician never arrived)")
    print("  4. cancellation (Provider cancelled after confirmation)")
    
    dispute_types = {
        "1": "quality",
        "2": "price_disagreement",
        "3": "no_show",
        "4": "cancellation"
    }
    
    while True:
        dis_sel = input(f"{CYAN}Select dispute type (1-4): {RESET}").strip()
        if dis_sel in dispute_types:
            dis_type = dispute_types[dis_sel]
            break
        print(f"{RED}Invalid choice. Select a number between 1 and 4.{RESET}")

    dis_details = input(f"{CYAN}Provide details of the dispute: {RESET}").strip()
    if not dis_details:
        dis_details = "The technician was extremely late and did not fix it properly."

    typewriter_print(f"\nSubmitting dispute to AGT-06 DisputeAgent...", RED)
    try:
        dispute_res = requests.post(f"{API_BASE_URL}/dispute", json={
            "booking_id": booking_id,
            "dispute_type": dis_type,
            "details": dis_details
        })
        dispute_data = dispute_res.json()
        print()
        print(f"{BOLD}Dispute ID:{RESET}        {dispute_data.get('dispute_id')}")
        print(f"{BOLD}Dispute Status:{RESET}    {RED if dispute_data.get('status') == 'under_review' else GREEN}{BOLD}{dispute_data.get('status').upper()}{RESET}")
        print(YELLOW + "+-------------------------------------------------------")
        print(f"| {YELLOW}{BOLD}DISPUTE RESOLUTION RESOLUTION:{RESET} {dispute_data.get('resolution')}")
        print(YELLOW + "+-------------------------------------------------------" + RESET)
    except Exception as e:
        typewriter_print(f"Dispute submission failed: {e}", RED)
        return

    print(RED + "==========================================================" + RESET)
    print()
    typewriter_print("[SUCCESS] DEMO SIMULATION SUCCESSFULLY COMPLETED!", GREEN + BOLD)
    typewriter_print("All 7 agents successfully run and logged. See agent trace artifacts under `/Fixify-agents/traces/`.", WHITE)
    print()

    # Sync with mobile - Reset to index
    if adb_active:
        send_mobile_deeplink("index")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nDemo interrupted.")
