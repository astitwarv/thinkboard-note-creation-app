import mongoose  from "mongoose";
import bcrypt from "bcryptjs"; 

const userSchema = new mongoose.Schema(
  {
    name: {type: String, required:true, trim: true}, 
    email: {type: String, required: true, unique: true, lowercase: true, trim: true}, 
    password: {type: String, required: true, minlength: 8, select: false}, 

    // if forgot password  
    resetOtpHash: {type: String, select: false}, 
    resetOtpExpires: {type: Date, select: false},
    resetOtpAttempts: {type: Number, default: 0,select:false},

  }, 
  {timestamps: true}      // adds createdAt and updatedAt
); 


// runs automatically before every user.save() / User.create()
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);     // converts the normal password to a hash with saltrounds of 10 (complexity of hash is 2^10 = 1024 times hashed)
});

// checks a typed password against the stored hash
userSchema.methods.comparePassword = function (candidate) { 
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;