import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:pin_code_fields/pin_code_fields.dart';
import 'package:part_2/screens/home_screen.dart';

class VerificationCodeScreen extends StatefulWidget {
  const VerificationCodeScreen({super.key});

  static const routeName = '/verification_code';

  @override
  State<VerificationCodeScreen> createState() => VerificationCodeScreenState();
}

class VerificationCodeScreenState extends State<VerificationCodeScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFFF7F8FA),
      body: Container(
        padding: const EdgeInsets.all(18.0),
        child: SingleChildScrollView(
          child: Column(
            children: [
              SizedBox(height: 40),
              //"Watetrackie" text
              Container(
                alignment: Alignment.center,
                padding: const EdgeInsets.only(bottom: 40.0),
                width: double.infinity,
                child: Text(
                  "Watetrackie",
                  style: TextStyle(
                    fontSize: 48.0,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF06AFBE),
                  ),
                ),
              ),
              // "phone number been sent to" text
              Text(
                "A 6 digit code has been sent to +65 52839174.",
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 24.0,
                  fontWeight: FontWeight.w400,
                  color: Color(0xFF606060),
                ),
              ),
              SizedBox(height: 24),
              //container for phone number input
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 1),
                width: 309,
                decoration: BoxDecoration(
                  color: Color(0xFFFFFFFF),
                  borderRadius: BorderRadius.circular(20.0),
                  border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
                ),
                //pincodetextfield for phone number input
                child: PinCodeTextField(
                  appContext: context,
                  length: 6,
                  keyboardType: TextInputType.number,
                  inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                  animationType: AnimationType.none,
                  pinTheme: PinTheme(
                    shape: PinCodeFieldShape.underline,
                    fieldHeight: 50,
                    fieldWidth: 40,
                    activeColor: Color(0xFF949494),
                    selectedColor: Color(0xFF949494),
                    inactiveColor: Color(0xFF949494),
                  ),
                  cursorColor: Color(0xFF36DAD9),
                  onChanged: (_) {},
                ),
              ),
              SizedBox(height: 32),
              //container for verify button
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 1),
                width: 309,
                decoration: BoxDecoration(
                  color: Color(0xFF36DAD9),
                  borderRadius: BorderRadius.circular(20.0),
                ),
                //textbutton for verify
                child: TextButton(
                  style: TextButton.styleFrom(
                    backgroundColor: Color(0xFF36DAD9),
                    minimumSize: Size(309, 56),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(20.0),
                    ),
                    textStyle: TextStyle(
                      fontSize: 32.0,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  onPressed: () {
                    Navigator.of(context).pushNamed(HomeScreen.routeName);
                  },
                  child: Text("Verify", style: TextStyle(color: Colors.white)),
                ),
              ),
              SizedBox(height: 32),
              //textbutton for Resend code
              TextButton(
                style: TextButton.styleFrom(
                  textStyle: TextStyle(
                    fontSize: 28.0,
                    fontWeight: FontWeight.w500,
                  ),
                ),
                onPressed: () {},
                child: Text(
                  "Resend code",
                  style: TextStyle(color: Color(0xFF606060)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
