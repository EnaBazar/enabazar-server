import { SendVerficationCode, WelcomeEmail } from "../middleware/Email.js"
import usermodel from "../models/User.js"
import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs'
import { randomBytes } from "crypto";
import generatedAccessToken from "../utils/generatedAccessToken.js";
import generatedRefreshToken from "../utils/generatedRefreshToken.js";
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import Reviewsmodel from "../models/reviews.model.js";
import sendSMS from "../utils/sendSMS.js";






//cloudinary configaration

cloudinary.config({
     
    cloud_name: process.env.cloudinary_Config_Cloud_Name,
    api_key: process.env.cloudinary_Config_api_key,
    api_secret: process.env.cloudinary_Config_api_secret,
    secure: true,
});
 //registration//
      

const register = async (req, res) => {
  try {
    const { mobile, password, name } = req.body;

    if (!mobile || !password || !name) {
      return res.status(400).json({
        error: true,
        message: "সব ফিল্ড লাগবে",
      });
    }

    const exist = await usermodel.findOne({ mobile });

    // ✅ যদি আগে verify হয়ে থাকে → register করতে পারবে না
    if (exist && exist.verify_mobile === true) {
      return res.status(400).json({
        error: true,
        message: "এই নাম্বার দিয়ে আগে থেকেই একাউন্ট আছে",
      });
    }

    // ✅ যদি verify না করা থাকে → পুরানোটা delete করে দাও
    if (exist && exist.verify_mobile === false) {
      await usermodel.deleteOne({ _id: exist._id });
    }

    // 🔍 Check if user is allowed by admin
    if (exist && exist.verify_admin === false) {
      return res.status(403).json({
        error: true,
        message: "আপনাকে প্রবেশের জন্য অনুমতি নিতে হবে",
      });
    }

    // 🔐 password hash
    const salt = await bcryptjs.genSalt(10);
    const hashPassword = await bcryptjs.hash(password, salt);

    // 🔢 নতুন OTP generate
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const user = new usermodel({
      name,
      mobile,
      password: hashPassword,
      otp,
      otpExpires: Date.now() + 5 * 60 * 1000,
      verify_mobile: false,
    });

    await user.save();

    // 📩 SMS send
    await sendSMS(mobile, otp);

    return res.json({
      success: true,
      message: "নতুন OTP পাঠানো হয়েছে",
    });

  } catch (error) {
    return res.status(500).json({
      error: true,
      message: "Server error",
    });
  }
};

const otplogin = async (req, res) => {
  try {
    const { mobile, name } = req.body;

    if (!mobile) {
      return res.status(400).json({ error: true, message: "Mobile is required" });
    }

    if (!name) {
      return res.status(400).json({ error: true, message: "Name is required" });
    }

    // 🔍 Check if user exists
    const user = await usermodel.findOne({ mobile, name });

    if (!user) {
      return res.status(404).json({ error: true, message: "User not found" });
    }

    // 3️⃣ ✅ Check if mobile is verified by admin
    if (!user.verify_admin) {
      return res.status(403).json({
        message: "আপনাকে প্রবেশের জন্য অনুমতি নিতে হবে",
        error: true,
        success: false,
       // 👉 frontend can understand this
      });
    }

    // 🔥 Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000);

    // 👉 Save OTP in DB
    user.otp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000; // OTP expires in 5 minutes
    user.verify_mobile = false;

    await user.save();

    // 📤 Send OTP via SMS
    await sendSMS(mobile, otp);
    console.log("OTP:", otp); // Keep this for debugging purposes only (remove in production)

    // ✅ Return success response
    return res.status(200).json({
      error: false,
      message: "OTP sent successfully",
    });

  } catch (err) {
    console.error("Error in OTP login:", err); // Log the detailed error
    return res.status(500).json({ error: true, message: "Server error", details: err.message });
  }
}



export async function verifyMobileOtp(req, res) {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({
        error: true,
        message: "Mobile and OTP are required",
      });
    }

    const user = await usermodel.findOne({ mobile });

    if (!user) {
      return res.status(400).json({
        error: true,
        message: "User not found",
      });
    }

    // 🔴 OTP expired হলে user delete
    if (!user.otpExpires || user.otpExpires < Date.now()) {

      // যদি এখনও verify না হয়ে থাকে
      if (!user.verify_mobile) {
        await usermodel.deleteOne({ _id: user._id });
      }

      return res.status(400).json({
        error: true,
        message: "OTP expired. Please register again.",
      });
    }

    // 🔴 Invalid OTP
    if (!user.otp || user.otp !== otp.toString()) {
      return res.status(400).json({
        error: true,
        message: "Invalid OTP",
      });
    }

if (user.isBlocked || user.status !== "Active") {
  return res.status(403).json({
    error: true,
    success: false,
    message: "আপনার অ্যাকাউন্টটি বর্তমানে চালু নেই",
  });
}


    // ✅ Verify success
    user.verify_mobile = true;
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    // 🔐 Generate Tokens
    const accesstoken = jwt.sign(
      { id: user._id, role: user.role },
      process.env.SECRET_KEY_ACCESS_TOKEN,
      { expiresIn: "1d" }
    );

    const refreshtoken = jwt.sign(
      { id: user._id },
      process.env.SECRET_KEY_REFRESH_TOKEN,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      error: false,
      message: "Mobile verified successfully",
      data: {
        accesstoken,
        refreshtoken,
        user,
      },
    });

  } catch (error) {
    return res.status(500).json({
      error: true,
      message: error.message,
    });
  }
}

export async function UpadteverifyMobileOtp(req, res) {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({
        error: true,
        message: "Mobile and OTP are required",
      });
    }

   const user = await usermodel.findOne({ 
  $or: [
    { mobile: mobile },      // রেজিস্টার বা current mobile
    { newMobile: mobile }    // mobile change
  ]
});

    if (!user) {
      return res.status(400).json({
        error: true,
        message: "User not found",
      });
    }

    // 🔴 OTP expired হলে user delete
    if (!user.otpExpires || user.otpExpires < Date.now()) {

      // যদি এখনও verify না হয়ে থাকে
      if (!user.verify_mobile) {
        await usermodel.deleteOne({ _id: user._id });
      }

      return res.status(400).json({
        error: true,
        message: "OTP expired. Please register again.",
      });
    }

    // 🔴 Invalid OTP
    if (!user.otp || user.otp !== otp.toString()) {
      return res.status(400).json({
        error: true,
        message: "Invalid OTP",
      });
    }

    // ✅ Verify success
    user.verify_mobile = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    user.mobile = user.newMobile;
   user.newMobile = undefined;
 

    await user.save();

    // 🔐 Generate Tokens
    const accesstoken = jwt.sign(
      { id: user._id, role: user.role },
      process.env.SECRET_KEY_ACCESS_TOKEN,
      { expiresIn: "1d" }
    );

    const refreshtoken = jwt.sign(
      { id: user._id },
      process.env.SECRET_KEY_REFRESH_TOKEN,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      error: false,
      message: "Mobile verified successfully",
      data: {
        accesstoken,
        refreshtoken,
        user,
      },
    });

  } catch (error) {
    return res.status(500).json({
      error: true,
      message: error.message,
    });
  }
}




export async function resendOtp(req, res) {
  try {
    const { mobile } = req.body;

    const user = await usermodel.findOne({ mobile });

    if (!user) {
      return res.status(400).json({
        error: true,
        message: "User not found",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otp;
    user.otpExpires = Date.now() + 5 * 60 * 1000;

    await user.save();

    await sendSMS(mobile, `Your new OTP is ${otp}`);

    return res.json({
      success: true,
      message: "New OTP sent",
    });

  } catch (error) {
    return res.status(500).json({
      error: true,
      message: error.message,
    });
  }
}



const  registerPanel=async(req,res)=>{
    
    try{
        
   const {mobile,password,name}=req.body
   
        if (!mobile || !password || !name){
            
            return res.status(400).json({error:true,success:false,message:"All fields are required"})
        }
        const ExistsUser= await usermodel.findOne({mobile})
        if (ExistsUser){
        return res.status(400).json({error:true,success:false,message:"User Already Exists Please Login"})
            
        }
        const salt = await bcryptjs.genSalt(10)
        const hashPassword =await bcryptjs.hash(password,salt)
  
        const user= new usermodel({
            mobile,
            password:hashPassword,
            name,
            otp : "",
            otpExpires : Date.now() + 600000,  
        })
        const token =jwt.sign(
        {
        mobile: user.mobile, id: user._id },
        process.env.JSON_WEB_TOKEN_SECRET_KEY  
        )
        await user.save()
        return res.status(200).json({success:true,error:false,message:"User Register Successfuly", token: token, user})
        }catch(error){
        console.log(error)
        return res.status(500).json({success:false,error:true,message:"internet Server error"})
        }
        }


// verify email
const VerifyEmail=async(req,res)=>{
    
    try{
      const {otp} = req.body
      const user = await usermodel.findOne({
          verificationCode:otp
      })
      if (!user) {
        return res.status(400).json({error:true, success:false,message:"inavlid or Exprired Code"})
          
      }
      user.verify_email=true,
      user.verificationCode=undefined
      await user.save()
   
      await WelcomeEmail(user.email,user.name)
    
      return res.status(200).json({error:false,success:true,message:"Email Verified Successfully"})
    }catch(error){
        console.log(error)
        return res.status(500).json({ error:true,success:false,message:"internet Server error"})
    }
    
}


export async function authWithGoogle(request,response){
    const {name, email, password, avatar, mobile, role} = request.body;
    
    try {
        const existingUser = await usermodel.findOne({email: email});
       
        if (!existingUser){
            const user = await usermodel.create({
                name: name,
                mobile: mobile,
                email: email,
                password: "null",
                avatar: avatar,
                role: role,
                verify_email:true,
                signUpWithGoogle:true
            });
              
              await user.save();
              
    const accesstoken = await generatedAccessToken(user._id)
    const refreshtoken = await generatedRefreshToken(user._id)
    
  await usermodel.findByIdAndUpdate(user?._id,{
        last_login_date : new Date()
    })
 
    const cookiesOption = {
        
        httpOnly :true,
        secure :true,
        sameSite :"none"
    }
   response.cookie('accessToken',accesstoken,cookiesOption) 
   response.cookie('refreshToken',refreshtoken,cookiesOption)   
   return response.json({   
       message : "Login Sccessfully",
       error : false,
       success : true,
       data :{       
           accesstoken,
           refreshtoken
       }       
   })
        }else{
            
            
    const accesstoken = await generatedAccessToken(existingUser._id)
    const refreshtoken = await generatedRefreshToken(existingUser._id)
    
  await usermodel.findByIdAndUpdate(existingUser?._id,{
        last_login_date : new Date()
    })
 
    const cookiesOption = {
        
        httpOnly :true,
        secure :true,
        sameSite :"none"
    }
   response.cookie('accessToken',accesstoken,cookiesOption) 
   response.cookie('refreshToken',refreshtoken,cookiesOption)   
   return response.json({   
       message : "Login Sccessfully",
       error : false,
       success : true,
       data :{       
           accesstoken,
           refreshtoken
       }       
   }) 
            
        }
    } catch (error) {
    
        return response.status(500).json({
        error:true,
        success:false,
        message: error.message || error}) 
    }
}

export async function loginUserController(request, response) {
  try {
    const { mobile, name } = request.body;

    if (!mobile || !name) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "নাম ও মোবাইল নাম্বার দিন",
      });
    }

    // Bangladesh mobile validation
    if (!/^01[3-9]\d{8}$/.test(mobile)) {
      return response.status(400).json({
        error: true,
        success: false,
        message: "সঠিক মোবাইল নাম্বার দিন",
      });
    }

    // Mobile দিয়ে User খুঁজবে
    let user = await usermodel.findOne({ mobile });

    // আগে Account থাকলে
    if (user) {

      if (user.isBlocked) {
        return response.status(403).json({
          error: true,
          success: false,
          message: "আপনার Account Block করা হয়েছে",
        });
      }

      if (user.status !== "Active") {
        return response.status(403).json({
          error: true,
          success: false,
          message: "আপনাকে প্রবেশের জন্য Admin-এর অনুমতি নিতে হবে",
        });
      }

      // আগে OTP Verify না হয়ে থাকলে আবার OTP পাঠাবে
      if (!user.verify_mobile) {
        const otp = Math.floor(
          100000 + Math.random() * 900000
        ).toString();

        user.name = name.trim();
        user.otp = otp;
        user.otpExpires = Date.now() + 5 * 60 * 1000;

        await user.save();
        await sendSMS(mobile, otp);

        return response.json({
          error: false,
          success: true,
          requiresOtp: true,
          message: "আপনার মোবাইলে OTP পাঠানো হয়েছে",
        });
      }

      // আগে Verify হয়ে থাকলে সরাসরি Login
      const accesstoken = await generatedAccessToken(user._id);
      const refreshtoken = await generatedRefreshToken(user._id);

      user.last_login_date = new Date();
      await user.save();

      const cookiesOption = {
        httpOnly: true,
        secure: true,
        sameSite: "none",
      };

      response.cookie("accessToken", accesstoken, cookiesOption);
      response.cookie("refreshToken", refreshtoken, cookiesOption);

      return response.json({
        error: false,
        success: true,
        message: "Login Successfully",
        data: {
          accesstoken,
          refreshtoken,
        },
      });
    }

    // Account না থাকলে নতুন Account তৈরি করবে
    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    // Schema-তে password required, তাই random password hash করে রাখছি
    const randomPassword = randomBytes(32).toString("hex");
    const salt = await bcryptjs.genSalt(10);
    const hashPassword = await bcryptjs.hash(randomPassword, salt);

    user = new usermodel({
      name: name.trim(),
      mobile,
      password: hashPassword,
      otp,
      otpExpires: Date.now() + 5 * 60 * 1000,
      verify_mobile: false,
      status: "Active",
    });

    await user.save();

    await sendSMS(mobile, otp);

    return response.json({
      error: false,
      success: true,
      requiresOtp: true,
      message: "নতুন Account তৈরি হয়েছে। আপনার মোবাইলে OTP পাঠানো হয়েছে",
    });

  } catch (error) {
    console.error("Login Error:", error);

    return response.status(500).json({
      error: true,
      success: false,
      message: error.message || "Server error",
    });
  }
}



//loginPanel user
export async function loginPanelUserController(request, response) {
   try {
      const { mobile } = request.body;

      // 1. User find
      const user = await usermodel.findOne({ mobile });

      if (!user) {
         return response.status(400).json({
            message: "User not registered",
            error: true,
            success: false
         });
      }

      // 2. Status check
      if (user.status !== "Active") {
         return response.status(400).json({
            message: "Connect to admin",
            error: true,
            success: false
         });
      }

      // 3. এখানে আর কিছু compare করার দরকার নেই
      // কারণ আপনি শুধু mobile দিয়ে login করতে চান

      // 4. Tokens generate
      const accessToken = await generatedAccessToken(user._id);
      const refreshToken = await generatedRefreshToken(user._id);

      // 5. Update last login
      await usermodel.findByIdAndUpdate(user._id, {
         last_login_date: new Date()
      });

      // 6. Cookie options
      const cookiesOption = {
         httpOnly: true,
         secure: true,
         sameSite: "none"
      };

      // 7. Set cookies
      response.cookie("accessToken", accessToken, cookiesOption);
      response.cookie("refreshToken", refreshToken, cookiesOption);

      return response.json({
         message: "Login Successfully",
         error: false,
         success: true,
         data: {
            accessToken,
            refreshToken
         }
      });

   } catch (error) {
      return response.status(500).json({
         message: error.message || error,
         error: true,
         success: false
      });
   }
}



//logout user
 export async function logoutController(request,response) {   
    try{
        
     const userid = request.userId    
    
     const cookiesOption = {      
         httpOnly :true,
         secure :true,
         sameSite :"none"
     }
    response.clearCookie('accessToken',cookiesOption) 
    response.clearCookie('refreshToken',cookiesOption)   
    
    const removeRefreshToken = await usermodel.findByIdAndUpdate(userid,{
        refresh_token : ""
    })
    return response.json({        
        message : "Logout successfully",
        error : false,
        success : true,      
    })        
    } catch(error){       
        return response.status(500).json({
         message : error.message || error ,
         error : true,
         success : false          
        })
    }
  }
 
 //image upload
 
 var imagesArr = [];
 
 export async function userAvatarController(request, response) {
  try {
    const userId = request.userId;
    const files = request.files;

    const user = await usermodel.findById(userId);

    if (!user) {
      return response.status(404).json({
        message: "User Not Found",
        error: true,
        success: false,
      });
    }

    // 🔥 পুরানো avatar delete (যদি থাকে)
    if (user.avatar && Array.isArray(user.avatar)) {
      for (const url of user.avatar) {
        const parts = url.split("/");
        const fileName = parts[parts.length - 1].split(".")[0];
        await cloudinary.uploader.destroy(fileName);
      }
    }

    const uploadedImages = [];

    for (const file of files) {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: "avatars",
      });

      uploadedImages.push(result.secure_url);

      // local file delete
      fs.unlinkSync(file.path);
    }

    // ✅ Multiple image save
    user.avatar = uploadedImages;   // array save করলাম
    await user.save();

    return response.status(200).json({
      success: true,
      avatar: uploadedImages,
    });

  } catch (error) {
    return response.status(500).json({
      message: error.message,
      error: true,
      success: false,
    });
  }
}
 
 //image remove from cloudinary Data
 
 export async function removeimageFromCloudinary(request,response) {
    const imgUrl = request.query.img;
    const urlArr =imgUrl.split("/");
    const image = urlArr[urlArr.length -1];
    const imageName = image.split(".")[0];
    
    
  
    if (imageName) {
        
      const res = await cloudinary.uploader.destroy(
        imageName,
        (error,result)=> {
            
        }
    );
      if (res){
          
          response.status(200).send(res);
      }
        
    }
 }
 
 
 
 
 
 
 // Update user Deatils
 
export async function updateUserDeatils(request, response) {
  try {
    const userId = request.userId;
    const { name, mobile } = request.body;

    const userExist = await usermodel.findById(userId);
    if (!userExist) {
      return response.status(400).json({
        error: true,
        message: "User not found"
      });
    }

    // যদি mobile change না হয় → শুধু name update
    if (mobile === userExist.mobile) {

      userExist.name = name;
      await userExist.save();

      return response.json({
        error: false,
        message: "Profile updated successfully",
        user: userExist
      });
    }

    // 🔥 Mobile change হলে

    const otp = Math.floor(100000 + Math.random() * 900000);
    const otpExpires = Date.now() + 5 * 60 * 1000; // 5 min

    userExist.name = name;
    userExist.newMobile = mobile; // temp field
    userExist.otp = otp;
    userExist.otpExpires = otpExpires;
    userExist.verify_mobile = false;

    await userExist.save();

    // এখানে SMS send করবে
   await sendSMS(mobile, otp);
    return response.json({
      error: false,
      message: "OTP sent to new mobile number",
      isMobileChange: true
    });

  } catch (error) {
    return response.status(500).json({
      error: true,
      message: error.message
    });
  }
}
 

 // Login with Otp Verification
 
export async function loginotpverification(request, response) {
  try {
    const userId = request.userId;
    const { name, mobile } = request.body;

    const userExist = await usermodel.findById(userId);
    if (!userExist) {
      return response.status(400).json({
        error: true,
        message: "User not found"
      });
    }

 
   

    // 🔥 Mobile change হলে

    const otp = Math.floor(100000 + Math.random() * 900000);
    const otpExpires = Date.now() + 5 * 60 * 1000; // 5 min

    userExist.name = name;
    userExist.mobile = mobile; // temp field
    userExist.otp = otp;
    userExist.otpExpires = otpExpires;
    userExist.verify_mobile = false;

    await userExist.save();

    // এখানে SMS send করবে
   await sendSMS(mobile, otp);
    return response.json({
      error: false,
      message: "OTP sent to new mobile number",
      isMobileChange: true
    });

  } catch (error) {
    return response.status(500).json({
      error: true,
      message: error.message
    });
  }
}






 // forgot password recovery
 
 
 
 export async function forgotPasswordController(request,response) {
    try{
        const {email} = request.body
        
        const user = await usermodel.findOne({email:email})
        
        if (!user){
            
            return response.status(400).json({
                
                message : "Email not avaiable",
                error:true,
                success: false
            })    
        } else {
             let verifyCode = Math.floor(100000 + Math.random() * 900000).toString(); 
            user.otp = verifyCode;
            user.otpExpires = Date.now() + 600000;
            await user.save();
            
            
            
            SendVerficationCode(user.email,verifyCode)
            
            return response.json({
                message:"Send otp please check your email",
                error:false,
                success:true
            })
            
        } 
     
    }catch(error){
        
        return response.status(500).json({
            
            message: error.message || error,
            error:true,
            success:false
        })
        
    }
 }
  
  
  
  //verify forgot password otp
  
  
  export async function verifyForgotPasswordOtp(request,response) {
      
    try{
        
        const {email,otp} = request.body
        
        const user =await usermodel.findOne({email:email})
        
        
        if (!user){
            
            return response.status(400).json({
                
                message: "Email not available",
                error:true,
                seccess:false
            })
        }
        
        
        if (!email || !otp){
            
            return response.status(400).json({
                
                message: "Provied required field email otp",
                error:true,
                success:false
            }) 
            
        }
        
        if(otp !== user.otp){
            
            return response.status(400).json({
                
                message: "Invailid OTP",
                error:true,
                success:false
            })
        }
        
        const currentTime = new Date().toString()
        
        if(user.otpExpires < currentTime){
            
            return response.status(400).json({
                
                message: "Otp expired",
                error:true,
                success:false
            })
        }
        
        
        user.otp ="";
        user.otpExpires ="";
        
        await user.save();
        
        return response.status(200).json({
                
            message: "OTP Veriified!",
            error:false,
            success:true
        })
        
    } catch (error) {
        
        return response.status(500).json({
                
            message: error.message || error,
            error:true,
            success:false
        })
    }
    
  }
  
  
  
  //Reset password
  
  export async function resetpassword(request,response) {
    try{
        const { newPassword, confirmPassword } = request.body;
        if ( !newPassword || !confirmPassword) {
            
            return response.status(400).json({
                error:true,
                success:false,
                message : "Provide required fields email, newPassword,confirmPassword"
            })
        }
        const user = await usermodel.findOne({ mobile });
        if(!user){
            return response.status(400).json({
                
                message: "Email is not available",
                error:true,
                success:false
            })
        }
        
        if(newPassword !== confirmPassword){
            return response.status(400).json({
                
                message: "NewPassword and Confirmpassword must be same",
                error:true,
                success:false
            })
        }
        
        const salt = await bcryptjs.genSalt(10);
        const hashPassword = await bcryptjs.hash(confirmPassword, salt)
        
        user.password = hashPassword;
         await user.save();
        
     
        
        return response.json({
                
            message: "Password Reset successfully",
            error:false,
            success:true
        })
        
        
    } catch(error){
        return response.status(500).json({  
            message: error.message || error,
            error:true,
            success:false
        })
        
    }
  }
   //Reset password for admin
  
  export async function resetpasswordaccont(request,response) {
    try{
        const { email, oldpassword, newPassword, confirmPassword } = request.body;
        if (!email || !newPassword || !confirmPassword) {
            
            return response.status(400).json({
                error:true,
                success:false,
                message : "Provide required fields email, newPassword,confirmPassword"
            })
        }
        const user = await usermodel.findOne({ email });
        if(!user){
            return response.status(400).json({
                
                message: "Email is not available",
                error:true,
                success:false
            })
        }
        
        
        
        
        
        if(user?.signUpWithGoogle===false){
               const checkPassword = await bcryptjs.compare(oldpassword, user.password);
        
        if(!checkPassword){
                return response.status(400).json({
                message: "Your old Password is Worng",
                error:true,
                success:false
            })
            
        }  
        }
   
        
        if(newPassword !== confirmPassword){
            return response.status(400).json({
                
                message: "NewPassword and Confirmpassword must be same",
                error:true,
                success:false
            })
        }
        
        const salt = await bcryptjs.genSalt(10);
        const hashPassword = await bcryptjs.hash(confirmPassword, salt)
        
        user.password = hashPassword;
        user.signUpWithGoogle = false;
         await user.save();
        
     
        
        return response.json({
                
            message: "Password is successfully",
            error:false,
            success:true
        })
        
        
    } catch(error){
        return response.status(500).json({  
            message: error.message || error,
            error:true,
            success:false
        })
        
    }
  }
 
 // Refersh token
 
 export async function refreshToken(request,response) {
    try{
        
        const refreshToken = request.cookies.refreshToken || request?.header?.authorization?.split("")[1]
        if(!refreshToken){
            return response.status(401).json({
                message: "Invaild token",
                error:true,
                success:false
            })
        }
        
        const  verifyToken  = await jwt.verify(refreshToken,process.env.SECRET_KEY_REFRESH_TOKEN)
        if(!verifyToken){
            return response.status(401).json({
                message: "Token is expired",
                error:true,
                success:false
            })   
        }
        const userId = verifyToken?._id;
        const newAccessToken = await generatedAccessToken(userId)
        
        const cookiesOption ={
            httpOnly : true,
            secure : true,
            sameSite: "None"
        }
        response.cookie('accessToken',newAccessToken,cookiesOption)
        
        return response.json({
                
            message: "New Access token generated",
            error:false,
            success:true,
            data :{
                accessToken :newAccessToken
            }
        })
        
        
    }catch(error){
        return response.status(500).json({
                
            message: error.message || error,
            error:true,
            success:false
        })
    }
 }
 
 // get Login user deatals
 
 export async function userDeatils(request,response) {
    try{
        const userId = request.userId
        console.log(userId)
        const user = await usermodel.findById(userId).select('-password -refresh_token'). populate('address_details')
   
   
   
        return response.json({
                
            message: "user details",
            data: user,
            error:false,
            success:true,
          
        })
        
    }catch(error){
        return response.json({       
            message: "Somthins is wrong",
            error:true,
            success:false
        })
        
    }
 }
 

// Reviews Controller
 export async function addReviews(request,response) {
     try {
        const {image,userName,review,rating,userId,productId} = request.body;
        const userReview = new Reviewsmodel({
            image:image,
            userName:userName,
            review:review,
            rating:rating,
            userId:userId,
            productId:productId
        })
        
        await userReview.save();
        
          return response.json({
                
            message: "Reviews added successfully",
            error:false,
            success:true,
          
        })
        
     } catch (error) {
        return response.json({       
            message: "Somthins is wrong",
            error:true,
            success:false
        })
     }
     
     
 }
// Get Reviews 
 export async function getReviews(request,response) {
     try {
        const productId = request.query.productId;
        const reviews = await Reviewsmodel.find({productId:productId})
        
        if(!reviews){
          return response.status(400).json({       
    
            error:true,
            success:false
        })  
        }
    return response.status(200).json({       
    
            error:false,
            success:true,
            reviews:reviews
        })  
        
     } catch (error) {
         return response.json({       
            message: "Somthins is wrong",
            error:true,
            success:false
        })
     }
 }

 

// Get All Users 
 export async function getAllusers(request,response) {
     try {

      const users = await usermodel.find()
  .populate("address_details") // <- এটি হবে object populate
  .sort({ createdAt: -1 });
        
        if(!users){
          return response.status(400).json({       
    
            error:true,
            success:false
        })  
        }
    return response.status(200).json({       
    
            error:false,
            success:true,
            users:users
        })  
        
     } catch (error) {
         return response.json({       
            message: "Somthins is wrong",
            error:true,
            success:false
        })
     }
 }

 // Get All Users 
 export async function getAllReviews(request,response) {
     try {

        const reviews = await Reviewsmodel.find();
        
        if(!reviews){
          return response.status(400).json({       
    
            error:true,
            success:false
        })  
        }
    return response.status(200).json({       
    
            error:false,
            success:true,
            reviews:reviews
        })  
        
     } catch (error) {
         return response.json({       
            message: "Somthins is wrong",
            error:true,
            success:false
        })
     }
 }



      //DeletemultipleProducts
              
export async function deletemultipleUsers(request, response) {
  const { ids } = request.body;

  // ইনপুট যাচাই
  if (!ids || !Array.isArray(ids)) {
    return response.status(400).json({
      error: true,
      success: false,
      message: "ভুল ইনপুট দেওয়া হয়েছে",
    });
  }

  try {
    // সব প্রোডাক্ট একসাথে খোঁজা
    const users = await usermodel.find({ _id: { $in: ids } });

    const imageDeletionPromises = [];

    for (const user of users) {
      if (!user || !user.images) continue;

      for (const imgUrl of user.images) {
        try {
          // ইমেজ URL থেকে publicId বের করা
          const urlArr = imgUrl.split("/");
          const lastSegment = urlArr[urlArr.length - 1];
          const publicIdWithExtension = lastSegment.split(",")[0];
          const publicId = publicIdWithExtension.split(".")[0];

          if (publicId) {
            // ইমেজ ডিলিটের প্রমিস তৈরি
            imageDeletionPromises.push(cloudinary.uploader.destroy(publicId));
          }
        } catch (err) {
          console.error("ইমেজ URL পার্স করতে সমস্যা:", err);
        }
      }
    }

    // সব ইমেজ একসাথে ডিলিট করো
    await Promise.all(imageDeletionPromises);

    // সব প্রোডাক্ট একসাথে ডিলিট করো
    await usermodel.deleteMany({ _id: { $in: ids } });

    return response.status(200).json({
      error: false,
      success: true,
      message: "All User Are Deleted",
    });
  } catch (error) {
    console.error("ডিলিট করার সময় সমস্যা:", error);
    return response.status(500).json({
      error: true,
      success: false,
      message: error.message || "সার্ভারে সমস্যা হয়েছে",
    });
  }
}

  
  
    //Delete Product 
  
 export async function DeleteUsers(request,response) { 
                                                                      
                  const users = await usermodel.findById(request.params.id) ;
                  
                  if (!users){
                    response.status(500).json({  
                        message:"Users Not found",          
                        error: true,
                        success: false
                    })
                    
                      
                  }  
                  
                  
                  const images = users.avatar;
                  
                  let img="";
                  for (img of images){
                           const imgUrl = img;
                  const urlArr =imgUrl.split("/");
                  const image = urlArr[urlArr.length -1];
                  const imageName = image.split(".")[0];
                    
                      
                        if (imageName) {
                      
                 cloudinary.uploader.destroy(
                      imageName,
                      (error,result)=> {
                          
                      });
                   
                      
                  }
                  }
                  
                   const deleteUser = await usermodel.findByIdAndDelete(request.params.id);                 
                   if(!deleteUser){
                    response.status(404).json({  
                        message:"User Not deleted",          
                        error: true,
                        success: false
                    })
                       
                   }
                  return response.status(200).json({  
                    message:"User  deleted",          
                    error: false,
                    success: true
                })
            }
export {register,otplogin, VerifyEmail,registerPanel}